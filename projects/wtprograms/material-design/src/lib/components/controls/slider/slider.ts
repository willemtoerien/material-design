import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  PLATFORM_ID,
  Signal,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormValueControl } from '@angular/forms/signals';
import { toSignal } from '@angular/core/rxjs-interop';
import { fromEvent, map, merge } from 'rxjs';
import { MdBaseControl } from '../base-control';
import { MdIcon } from '../../content/icon/icon';

const DEFAULT_MAX = 100;

@Component({
  selector: 'md-slider',
  templateUrl: 'slider.html',
  styleUrl: 'slider.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdIcon],
  host: {
    '[attr.vertical]': 'vertical() ? "" : null',
    '[attr.range]': 'range() ? "" : null',
    '[attr.step-indicator]': 'stepIndicator() ? "" : null',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.mouse-over]': 'mouseOver() ? "" : null',
    '[style.--_bar-1-width]': 'bar1Width()',
    '[style.--_bar-2-start]': 'bar2Start()',
    '[style.--_bar-2-width]': 'bar2Width()',
    '[style.--_bar-3-start]': 'bar3Start()',
    '[style.--_bar-3-width]': 'bar3Width()',
    '[style.--_handle-1-start]': 'handle1Start()',
    '[style.--_handle-2-start]': 'handle2Start()',
    '[style.--_step-size]': 'stepSize()',
  },
})
export class MdSlider
  extends MdBaseControl
  implements FormValueControl<number | [number, number]>
{
  readonly value = model<number | [number, number]>(0);
  readonly mdMin = input<number | undefined>(0);
  readonly mdMax = input<number | undefined>(DEFAULT_MAX);
  readonly step = input<number>();
  readonly range = input(false);
  readonly stepIndicator = input(false);
  readonly vertical = input(false);
  /** Icons inset into the active / inactive track segments (single sliders only). */
  readonly activeStartIcon = input<string>();
  readonly activeEndIcon = input<string>();
  readonly inactiveStartIcon = input<string>();
  readonly inactiveEndIcon = input<string>();

  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _platformId = inject(PLATFORM_ID);

  readonly percent1 = computed(
    () =>
      ((this.value1() - (this.mdMin() ?? 0)) / ((this.mdMax() ?? 1) - (this.mdMin() ?? 0))) * 100,
  );

  readonly percent2 = computed(() => {
    if (!this.range()) return 100;
    return (
      ((this.value2()! - (this.mdMin() ?? 0)) / ((this.mdMax() ?? 1) - (this.mdMin() ?? 0))) * 100
    );
  });

  readonly bar1Width = computed(() => {
    const p = this.percent1();
    return `calc(${p}% - ${p / 100} * 1rem)`;
  });

  readonly bar2Start = computed(() => {
    const p = this.percent1();
    return `calc(${p}% + ${(100 - p) / 100} * 1rem)`;
  });

  readonly bar2Width = computed(() => {
    if (!this.range()) {
      const p = this.percent1();
      return `calc(${100 - p}% - ${(100 - p) / 100} * 1rem)`;
    }
    const p1 = this.percent1();
    const p2 = this.percent2();
    return `calc(${p2}% - ${p2 / 100} * 1rem - ${p1}% - ${(100 - p1) / 100} * 1rem)`;
  });

  readonly bar3Start = computed(() => {
    if (!this.range()) return '0rem';
    const p = this.percent2();
    return `calc(${p}% + ${(100 - p) / 100} * 1rem)`;
  });

  readonly bar3Width = computed(() => {
    if (!this.range()) return '0rem';
    const p = this.percent2();
    return `calc(${100 - p}% - ${(100 - p) / 100} * 1rem)`;
  });

  readonly handle1Start = computed(() => {
    const p = this.percent1();
    return `calc(${p}% - ${p / 100} * 1rem)`;
  });

  readonly handle2Start = computed(() => {
    const p = this.percent2();
    return `calc(${p}% - ${p / 100} * 1rem)`;
  });

  readonly stepSize = computed(() => {
    if (!this.stepIndicator() || !this.step()) return '0%';
    const min = this.mdMin() ?? 0;
    const max = this.mdMax() ?? DEFAULT_MAX;
    const step = this.step()!;
    const totalSteps = (max - min) / step;
    return `${100 / totalSteps}%`;
  });

  readonly inputs = viewChildren<ElementRef<HTMLInputElement>>('rangeInput');
  private readonly _tooltips = viewChildren<ElementRef<HTMLElement>>('tooltip');

  readonly value1 = createValueFn<number>(
    () => {
      const value = this.value();
      return Array.isArray(value) ? value[0] : value;
    },
    (value) => {
      value = Math.max(value, this.mdMin() ?? 0);
      if (!this.range()) {
        this.value.set(value);
        return;
      }
      value = Math.min(value, this.value2() ?? this.mdMax() ?? DEFAULT_MAX);
      const currentValue = this.value();
      if (Array.isArray(currentValue)) {
        this.value.set([value, currentValue[1] ?? this.value2() ?? this.mdMax() ?? DEFAULT_MAX]);
      } else {
        this.value.set([value, this.value2() ?? this.mdMax() ?? DEFAULT_MAX]);
      }
    },
  );

  readonly value2 = createValueFn<number | undefined>(
    () => {
      if (!this.range()) return undefined;
      const value = this.value();
      return Array.isArray(value) ? value[1] : (this.mdMax() ?? DEFAULT_MAX);
    },
    (value) => {
      value ??= this.mdMax() ?? DEFAULT_MAX;
      value = Math.max(this.value1(), value);
      if (!this.range()) return;
      const currentValue = this.value();
      if (Array.isArray(currentValue)) {
        this.value.set([currentValue[0] ?? this.value1(), value]);
      } else {
        this.value.set([this.value1(), value]);
      }
    },
  );

  readonly mouseOver = toSignal(
    merge(
      fromEvent(this.hostElement, 'pointerenter').pipe(map(() => true)),
      fromEvent(this.hostElement, 'pointerleave').pipe(map(() => false)),
    ),
    { initialValue: false },
  );

  constructor() {
    super();
    // Keep each tooltip's width available for vertical positioning.
    effect((onCleanup) => {
      if (!isPlatformBrowser(this._platformId)) return;
      const tooltips = this._tooltips();
      if (!tooltips.length) return;
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          element.style.setProperty('--_tooltip-width', `${element.offsetWidth}px`);
        }
      });
      for (const tooltip of tooltips) observer.observe(tooltip.nativeElement);
      onCleanup(() => observer.disconnect());
    });
  }

  input1Change(event: Event) {
    event.preventDefault();
    const input = event.target as HTMLInputElement;
    const numberValue = input.valueAsNumber;
    if (
      numberValue < (this.mdMin() ?? 0) ||
      (this.range() && numberValue > (this.value2() ?? this.mdMax() ?? DEFAULT_MAX))
    ) {
      input.valueAsNumber = Math.max(input.valueAsNumber, this.mdMin() ?? 0);
      if (this.range()) {
        input.valueAsNumber = Math.min(
          input.valueAsNumber,
          this.value2() ?? this.mdMax() ?? DEFAULT_MAX,
        );
      }
      this.value1.set(input.valueAsNumber);
      return;
    }
    this.value1.set(numberValue);
  }

  input2Change(event: Event) {
    event.preventDefault();
    if (!this.range()) return;
    const input = event.target as HTMLInputElement;
    const numberValue = input.valueAsNumber;
    if (numberValue > (this.mdMax() ?? DEFAULT_MAX) || numberValue < this.value1()) {
      input.valueAsNumber = Math.min(input.valueAsNumber, this.mdMax() ?? DEFAULT_MAX);
      input.valueAsNumber = Math.max(input.valueAsNumber, this.value1());
      this.value2.set(input.valueAsNumber);
      return;
    }
    this.value2.set(numberValue);
  }

  pointerMove1(event: { clientX: number; clientY: number; target: EventTarget | null }) {
    this._raiseClosestInput(event, 0);
  }

  pointerMove2(event: { clientX: number; clientY: number; target: EventTarget | null }) {
    this._raiseClosestInput(event, 1);
  }

  touchMove1(event: TouchEvent) {
    const touch = event.touches[0];
    if (touch) this._raiseClosestInput({ ...touchPoint(touch), target: event.target }, 0);
  }

  touchMove2(event: TouchEvent) {
    const touch = event.touches[0];
    if (touch) this._raiseClosestInput({ ...touchPoint(touch), target: event.target }, 1);
  }

  /**
   * In range mode both inputs overlap. Raise the input whose handle is on the
   * pointer's side of the selected band so either handle can be grabbed.
   */
  private _raiseClosestInput(
    event: { clientX: number; clientY: number; target: EventTarget | null },
    index: 0 | 1,
  ) {
    if (!this.range()) return;
    const input = event.target as HTMLInputElement;
    const rect = input.getBoundingClientRect();

    let percentage: number;
    if (this.vertical()) {
      const y = event.clientY - rect.top;
      percentage = 100 - (y / rect.height) * 100;
    } else {
      const x = event.clientX - rect.left;
      percentage = (x / rect.width) * 100;
    }

    const p1 = this.percent1();
    const p2 = this.percent2();
    const middle = p1 + (p2 - p1) / 2;
    const firstActive = percentage <= middle;

    const other = this.inputs()[index === 0 ? 1 : 0]?.nativeElement;
    const currentActive = index === 0 ? firstActive : !firstActive;
    input.style.zIndex = currentActive ? '1' : '-1';
    if (other) other.style.zIndex = currentActive ? '-1' : '1';
  }
}

function touchPoint(touch: Touch) {
  return { clientX: touch.clientX, clientY: touch.clientY };
}

type ValueSignal<T> = Signal<T> & { set: (value: T) => void };

function createValueFn<T>(getter: () => T, setter: (value: T) => void): ValueSignal<T> {
  const signal = computed(() => getter()) as ValueSignal<T>;
  signal.set = (value: T) => setter(value);
  return signal;
}
