import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { delay, EMPTY, filter, from, map, merge, mergeMap, Observable, of, scan, share, switchMap, timer } from 'rxjs';
import { match } from 'ts-pattern';
import { hostElementEvents$ } from '../../../utilities/dom/host-element-events';

const EVENTS = [
  'click',
  'contextmenu',
  'pointercancel',
  'pointerdown',
  'pointerleave',
  'pointerup',
];

const TOUCH_DELAY_MS = 150;
const PRESS_GROW_MS = 450;
const MINIMUM_PRESS_MS = 225;
const INITIAL_ORIGIN_SCALE = 0.2;
const PADDING = 10;
const SOFT_EDGE_MINIMUM_SIZE = 75;
const SOFT_EDGE_CONTAINER_RATIO = 0.35;
const PRESS_PSEUDO = '::after';
const ANIMATION_FILL = 'forwards';

type RippleSize = {
  initialSize: number;
  rippleScale: string;
  rippleSize: string;
};

type PointerEventCoords = {
  x: number;
  y: number;
};

type TranslationCoordinates = {
  startPoint: PointerEventCoords;
  endPoint: PointerEventCoords;
};

/**
 * Interaction states for the ripple.
 *
 * On Touch:
 *  - `inactive` → `touchDelay` → `holding` → `waitingForClick` → `inactive`
 *  - `inactive` → `touchDelay` → `waitingForClick` → `inactive`
 *
 * On Mouse or Pen:
 *  - `inactive` → `waitingForClick` → `inactive`
 */
type StateName = 'inactive' | 'touchDelay' | 'holding' | 'waitingForClick';

type Command =
  | { readonly kind: 'startAnimation'; readonly positionEvent?: Event }
  | { readonly kind: 'endAnimation' };

interface MachineState {
  readonly name: StateName;
  readonly rippleStartEvent?: PointerEvent;
  readonly checkBoundsAfterContextMenu: boolean;
  readonly commands: readonly Command[];
}

type MachineInput =
  | { readonly kind: 'pointerdown'; readonly event: PointerEvent }
  | { readonly kind: 'pointerup'; readonly event: PointerEvent }
  | { readonly kind: 'pointerleave'; readonly event: PointerEvent }
  | { readonly kind: 'pointercancel'; readonly event: PointerEvent }
  | { readonly kind: 'touchDelayElapsed'; readonly event: PointerEvent }
  | { readonly kind: 'click' }
  | { readonly kind: 'contextmenu' };

interface Execution {
  readonly animation?: Animation;
  readonly pressed$: Observable<boolean>;
}

const INITIAL_STATE: MachineState = {
  name: 'inactive',
  checkBoundsAfterContextMenu: false,
  commands: [],
};

const INITIAL_EXECUTION: Execution = {
  pressed$: of(false),
};

function toInput(event: Event): MachineInput {
  return match(event.type)
    .with('click', () => ({ kind: 'click' }) as const)
    .with('contextmenu', () => ({ kind: 'contextmenu' }) as const)
    .otherwise(
      (type) =>
        ({
          kind: type as 'pointerdown' | 'pointerup' | 'pointerleave' | 'pointercancel',
          event: event as PointerEvent,
        }) as MachineInput,
    );
}

function isTouch({ pointerType }: PointerEvent) {
  return pointerType === 'touch';
}

function currentTimeMs(animation: Animation | undefined) {
  const currentTime = animation?.currentTime;
  if (typeof currentTime === 'number') {
    return currentTime;
  }
  if (currentTime) {
    return currentTime.to('ms').value;
  }
  return Infinity;
}

@Component({
  selector: 'md-ripple',
  template: '<div #surface class="md-ripple--surface"></div>',
  styleUrl: 'ripple.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    'aria-hidden': 'true',
    '[attr.pressed]': 'pressed() ? "" : null',
  },
})
export class MdRipple {
  private readonly _hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly for = input<HTMLElement | undefined>();
  private readonly _target = computed(() => this.for() ?? this._hostElement.parentElement);
  private readonly _surface = viewChild.required<ElementRef<HTMLElement>>('surface');

  private readonly _events$ = toObservable(this._target).pipe(
    switchMap((element) => (element ? hostElementEvents$(element, ...EVENTS) : EMPTY)),
    share(),
  );

  private readonly _inputs$: Observable<MachineInput> = merge(
    this._events$.pipe(map(toInput)),
    // The touch delay is modeled as its own input instead of an awaited
    // timeout: a delayed echo of the touch pointerdown that started it. The
    // reducer ignores it unless that same pointerdown is still the active one.
    this._events$.pipe(
      filter(
        (event): event is PointerEvent =>
          event.type === 'pointerdown' && isTouch(event as PointerEvent),
      ),
      delay(TOUCH_DELAY_MS),
      map((event) => ({ kind: 'touchDelayElapsed', event }) as const),
    ),
  );

  private readonly _commands$ = this._inputs$.pipe(
    scan((state, input) => this._reduce(state, input), INITIAL_STATE),
    mergeMap(({ commands }) => from(commands)),
  );

  readonly pressed = toSignal(
    this._commands$.pipe(
      scan((previous, command) => this._execute(previous, command), INITIAL_EXECUTION),
      switchMap(({ pressed$ }) => pressed$),
    ),
    { initialValue: false },
  );

  private _reduce(state: MachineState, input: MachineInput): MachineState {
    const current: MachineState = { ...state, commands: [] };
    return match(input)
      .with({ kind: 'pointerdown' }, ({ event }) => this._reducePointerdown(current, event))
      .with({ kind: 'touchDelayElapsed' }, ({ event }) =>
        this._reduceTouchDelayElapsed(current, event),
      )
      .with({ kind: 'pointerup' }, ({ event }) => this._reducePointerup(current, event))
      .with({ kind: 'click' }, () => this._reduceClick(current))
      .with({ kind: 'pointerleave' }, ({ event }) => this._reducePointerleave(current, event))
      .with({ kind: 'pointercancel' }, ({ event }) => this._reducePointercancel(current, event))
      .with({ kind: 'contextmenu' }, () => this._reduceContextmenu(current))
      .exhaustive();
  }

  private _reducePointerdown(state: MachineState, event: PointerEvent): MachineState {
    if (!this._shouldReactToEvent(state, event)) {
      return state;
    }

    const reacted: MachineState = { ...state, rippleStartEvent: event };
    if (!isTouch(event)) {
      return {
        ...reacted,
        name: 'waitingForClick',
        commands: [{ kind: 'startAnimation', positionEvent: event }],
      };
    }

    // After a long press contextmenu event, an extra `pointerdown` can be
    // dispatched to the pressed element. Check that the down is within bounds
    // of the element in this case.
    if (reacted.checkBoundsAfterContextMenu && !this._inBounds(event)) {
      return reacted;
    }

    return { ...reacted, name: 'touchDelay', checkBoundsAfterContextMenu: false };
  }

  private _reduceTouchDelayElapsed(state: MachineState, event: PointerEvent): MachineState {
    if (state.name !== 'touchDelay' || state.rippleStartEvent !== event) {
      return state;
    }

    return { ...state, name: 'holding', commands: [{ kind: 'startAnimation', positionEvent: event }] };
  }

  private _reducePointerup(state: MachineState, event: PointerEvent): MachineState {
    if (!this._shouldReactToEvent(state, event)) {
      return state;
    }

    if (state.name === 'holding') {
      return { ...state, name: 'waitingForClick' };
    }

    if (state.name === 'touchDelay') {
      return {
        ...state,
        name: 'waitingForClick',
        commands: [{ kind: 'startAnimation', positionEvent: state.rippleStartEvent }],
      };
    }

    return state;
  }

  private _reduceClick(state: MachineState): MachineState {
    if (state.name === 'waitingForClick') {
      return this._reduceEnd(state);
    }

    if (state.name === 'inactive') {
      // Keyboard synthesized click event: press without a pointer.
      return { ...this._reduceEnd(state), commands: [{ kind: 'startAnimation' }, { kind: 'endAnimation' }] };
    }

    return state;
  }

  private _reducePointerleave(state: MachineState, event: PointerEvent): MachineState {
    if (!this._shouldReactToEvent(state, event) || state.name === 'inactive') {
      return state;
    }

    // Release a held mouse or pen press that moves outside the element.
    return this._reduceEnd(state);
  }

  private _reducePointercancel(state: MachineState, event: PointerEvent): MachineState {
    if (!this._shouldReactToEvent(state, event)) {
      return state;
    }

    return this._reduceEnd(state);
  }

  private _reduceContextmenu(state: MachineState): MachineState {
    return { ...this._reduceEnd(state), checkBoundsAfterContextMenu: true };
  }

  private _reduceEnd(state: MachineState): MachineState {
    return {
      ...state,
      name: 'inactive',
      rippleStartEvent: undefined,
      commands: [{ kind: 'endAnimation' }],
    };
  }

  private _shouldReactToEvent(state: MachineState, event: PointerEvent) {
    if (!event.isPrimary) {
      return false;
    }

    if (state.rippleStartEvent && state.rippleStartEvent.pointerId !== event.pointerId) {
      return false;
    }

    if (event.type === 'pointerenter' || event.type === 'pointerleave') {
      return !isTouch(event);
    }

    return isTouch(event) || event.buttons === 1;
  }

  private _inBounds({ x, y }: PointerEvent) {
    const { top, left, bottom, right } = this._hostElement.getBoundingClientRect();
    return x >= left && x <= right && y >= top && y <= bottom;
  }

  /**
   * Executes a command produced by the reducer. The current animation lives in
   * the scanned {@link Execution} accumulator rather than a class field, and
   * `pressed$` describes how the pressed state evolves from this command on.
   */
  private _execute(previous: Execution, command: Command): Execution {
    return match(command)
      .with({ kind: 'startAnimation' }, ({ positionEvent }) => ({
        animation: this._startAnimation(previous.animation, positionEvent),
        pressed$: of(true),
      }))
      .with({ kind: 'endAnimation' }, () => {
        // Keep the ripple visible for at least MINIMUM_PRESS_MS after the
        // press animation started. The outer switchMap cancels this timer if
        // a new press starts in the meantime.
        const remaining = MINIMUM_PRESS_MS - currentTimeMs(previous.animation);
        return {
          animation: previous.animation,
          pressed$: remaining <= 0 ? of(false) : timer(remaining).pipe(map(() => false)),
        };
      })
      .exhaustive();
  }

  private _startAnimation(previousAnimation: Animation | undefined, positionEvent?: Event) {
    previousAnimation?.cancel();
    const rippleSize = this._determineRippleSize();
    const { startPoint, endPoint } = this._getTranslationCoordinates(rippleSize, positionEvent);
    const translateStart = `${startPoint.x}px, ${startPoint.y}px`;
    const translateEnd = `${endPoint.x}px, ${endPoint.y}px`;

    return this._surface().nativeElement.animate(
      {
        top: [0, 0],
        left: [0, 0],
        height: [rippleSize.rippleSize, rippleSize.rippleSize],
        width: [rippleSize.rippleSize, rippleSize.rippleSize],
        transform: [
          `translate(${translateStart}) scale(1)`,
          `translate(${translateEnd}) scale(${rippleSize.rippleScale})`,
        ],
      },
      {
        pseudoElement: PRESS_PSEUDO,
        duration: PRESS_GROW_MS,
        easing: 'ease-in-out',
        fill: ANIMATION_FILL,
      },
    );
  }

  private _determineRippleSize(): RippleSize {
    const { height, width } = this._hostElement.getBoundingClientRect();
    const maxDim = Math.max(height, width);
    const softEdgeSize = Math.max(SOFT_EDGE_CONTAINER_RATIO * maxDim, SOFT_EDGE_MINIMUM_SIZE);

    const initialSize = Math.floor(maxDim * INITIAL_ORIGIN_SCALE);
    const hypotenuse = Math.sqrt(width ** 2 + height ** 2);
    const maxRadius = hypotenuse + PADDING;

    return {
      initialSize,
      rippleScale: initialSize > 0 ? `${(maxRadius + softEdgeSize) / initialSize}` : '1',
      rippleSize: `${initialSize}px`,
    };
  }

  private _getNormalizedPointerEventCoords(pointerEvent: PointerEvent): PointerEventCoords {
    const { scrollX, scrollY } = window;
    const { left, top } = this._hostElement.getBoundingClientRect();
    const documentX = scrollX + left;
    const documentY = scrollY + top;
    const { pageX, pageY } = pointerEvent;
    return { x: pageX - documentX, y: pageY - documentY };
  }

  private _getTranslationCoordinates(
    rippleSize: RippleSize,
    positionEvent?: Event,
  ): TranslationCoordinates {
    const { height, width } = this._hostElement.getBoundingClientRect();
    const endPoint = {
      x: (width - rippleSize.initialSize) / 2,
      y: (height - rippleSize.initialSize) / 2,
    };

    let startPoint;
    if (positionEvent instanceof PointerEvent) {
      startPoint = this._getNormalizedPointerEventCoords(positionEvent);
    } else {
      startPoint = {
        x: width / 2,
        y: height / 2,
      };
    }

    startPoint = {
      x: startPoint.x - rippleSize.initialSize / 2,
      y: startPoint.y - rippleSize.initialSize / 2,
    };

    return { startPoint, endPoint };
  }
}
