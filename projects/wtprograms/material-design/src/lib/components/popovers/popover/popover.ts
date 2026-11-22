import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  Signal,
  ViewEncapsulation,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  concat,
  delay,
  distinctUntilChanged,
  EMPTY,
  filter,
  fromEvent,
  map,
  merge,
  of,
  share,
  skip,
  startWith,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { combineLatest } from 'rxjs';
import { elementSize$ } from '../../../utilities/dom/element-size';
import { hostElementEvents$ } from '../../../utilities/dom/host-element-events';
import { pxToRem } from '../../../utilities/dom/px-to-rem';

export type PopoverTrigger = 'click' | 'hover' | 'contextmenu' | 'manual';

export type PopoverState = 'closed' | 'opening' | 'opened' | 'closing';

export type PopoverBlockDirection = 'start' | 'end';
export type PopoverInlineDirection = 'start' | 'end';
export type PopoverBlock = `block-${PopoverBlockDirection}`;
export type PopoverInline = `inline-${PopoverInlineDirection}`;
export type PopoverSpanInline = `span-inline-${PopoverInlineDirection}`;
export type PopoverSpanBlock = `span-block-${PopoverBlockDirection}`;
export type PopoverSpan = PopoverSpanInline | PopoverSpanBlock;
export type PopoverCenter = 'center';
export type PopoverCorner = 'start' | 'end';

export type PopoverPositionArea =
  | `${PopoverBlock} ${PopoverCenter}`
  | `${PopoverBlock} ${PopoverSpan}`
  | PopoverBlock
  | `${PopoverInline} ${PopoverCenter}`
  | `${PopoverInline} ${PopoverSpan}`
  | PopoverInline
  | `${PopoverBlock} ${PopoverInline}`
  | PopoverCorner;

/** Time for the open/close transition to settle, matching the effects duration token. */
const SETTLE_MS = 200;

let nextAnchorId = 0;

@Component({
  selector: 'md-popover',
  template: '<ng-content />',
  styleUrl: 'popover.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    popover: 'manual',
    tabindex: '-1',
    '[style.position-anchor]': 'anchorName()',
    '[style.position-area]': '_areaValue()',
    '[style.width.rem]': '_anchorWidth() ?? null',
    '[attr.state]': 'state()',
  },
})
export class MdPopover {
  /** Trigger element whose events open the popover. Defaults to the parent element. */
  readonly for = input<HTMLElement | undefined>();
  /** Overrides the element the popover is positioned against. Defaults to `for`. */
  readonly positionFor = input<HTMLElement | undefined>();
  readonly area = input<PopoverPositionArea>('block-end');
  readonly trigger = input<PopoverTrigger>('click');
  readonly useAnchorWidth = input(false);
  readonly closeOnDocumentClick = input(true);
  readonly closeOnEscape = input(true);
  readonly closeOnMouseLeave = input(true);
  readonly openDelay = input(300);
  readonly closeDelay = input(200);

  private readonly _hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _document = inject(DOCUMENT);
  private readonly _platformId = inject(PLATFORM_ID);
  private readonly _generatedAnchorName = `--md-popover-anchor-${nextAnchorId++}`;
  private _cursorAnchor?: HTMLElement;
  private _openedAt = 0;

  protected readonly _areaValue = computed(() =>
    this.trigger() === 'contextmenu' ? 'block-end inline-end' : this.area(),
  );

  private readonly _triggerElement = computed(
    () => this.for() ?? this._hostElement.parentElement ?? undefined,
  );
  private readonly _anchorElement = computed(() => this.positionFor() ?? this._triggerElement());

  private readonly _existingAnchorName = signal<string | undefined>(undefined);
  readonly anchorName = computed(() => this._existingAnchorName() ?? this._generatedAnchorName);

  protected readonly _anchorWidth = toSignal(
    combineLatest([toObservable(this.useAnchorWidth), toObservable(this._anchorElement)]).pipe(
      switchMap(([useAnchorWidth, anchor]) =>
        useAnchorWidth && anchor && isPlatformBrowser(this._platformId)
          ? elementSize$(anchor).pipe(
              startWith(null),
              map(() => pxToRem(anchor.getBoundingClientRect().width, this._platformId)),
            )
          : of(undefined),
      ),
    ),
    { initialValue: undefined },
  );

  private readonly _triggerEvents$ = toObservable(this._triggerElement).pipe(
    switchMap((element) =>
      element
        ? hostElementEvents$(
            element,
            'click',
            'pointerenter',
            'pointerleave',
            'focusin',
            'focusout',
            'contextmenu',
          )
        : EMPTY,
    ),
    share(),
  );

  private readonly _click$ = this._triggerEvents$.pipe(
    filter((event) => this.trigger() === 'click' && event.type === 'click'),
    filter((event) => !event.composedPath().includes(this._hostElement)),
    map(() => !this.isOpen()),
  );

  private readonly _hover$ = merge(
    this._triggerEvents$,
    hostElementEvents$(this._hostElement, 'pointerenter', 'pointerleave', 'focusin', 'focusout'),
  ).pipe(
    filter((event) => {
      if (this.trigger() !== 'hover') return false;
      const opens = event.type === 'pointerenter' || event.type === 'focusin';
      const closes = event.type === 'pointerleave' || event.type === 'focusout';
      if (!opens && !closes) return false;
      if (
        closes &&
        !this.closeOnMouseLeave() &&
        (this.state() === 'opened' || this.state() === 'opening')
      ) {
        return false;
      }
      return true;
    }),
    switchMap((event) =>
      event.type === 'pointerenter' || event.type === 'focusin'
        ? of(true).pipe(delay(this.openDelay()))
        : of(false).pipe(delay(this.closeDelay())),
    ),
  );

  private readonly _contextmenu$ = this._triggerEvents$.pipe(
    filter((event) => this.trigger() === 'contextmenu' && event.type === 'contextmenu'),
    map((event) => {
      event.preventDefault();
      const mouseEvent = event as MouseEvent;
      const cursorAnchor = this._ensureCursorAnchor();
      const isRtl = getComputedStyle(this._hostElement).direction === 'rtl';
      cursorAnchor.style.insetInlineStart = isRtl
        ? `${window.innerWidth - mouseEvent.clientX}px`
        : `${mouseEvent.clientX}px`;
      cursorAnchor.style.insetBlockStart = `${mouseEvent.clientY}px`;
      return true;
    }),
  );

  private readonly _documentClick$ = fromEvent<Event>(this._document, 'click').pipe(
    filter(() => this.closeOnDocumentClick() && this.isOpen()),
    // Ignore the click that opened the popover (e.g. a manual toggle button).
    filter((event) => event.timeStamp > this._openedAt),
    filter((event) => {
      const path = event.composedPath();
      const triggerElement = this._triggerElement();
      const anchorElement = this._anchorElement();
      if (path.includes(this._hostElement)) return false;
      if (this.trigger() !== 'contextmenu' && triggerElement && path.includes(triggerElement)) {
        return false;
      }
      if (anchorElement && path.includes(anchorElement)) return false;
      return true;
    }),
    map(() => false),
  );

  private readonly _escape$ = fromEvent<KeyboardEvent>(this._document, 'keydown').pipe(
    filter((event) => this.closeOnEscape() && event.key === 'Escape' && this.isOpen()),
    map(() => false),
  );

  private readonly _closePopover$ = fromEvent<Event>(this._hostElement, 'closepopover').pipe(
    map(() => false),
  );

  private readonly _manual$ = new Subject<boolean>();

  private readonly _open$ = merge(
    this._click$,
    this._hover$,
    this._contextmenu$,
    this._documentClick$,
    this._escape$,
    this._closePopover$,
    this._manual$,
  ).pipe(
    filter(() => isPlatformBrowser(this._platformId)),
    startWith(false),
    distinctUntilChanged(),
    skip(1),
    tap((isOpen) => {
      if (isOpen) {
        this._openedAt = performance.now();
        if (!this._hostElement.matches(':popover-open')) {
          this._hostElement.showPopover();
        }
      }
    }),
    share(),
  );

  readonly isOpen: Signal<boolean> = toSignal(this._open$, { initialValue: false });

  private readonly _state$ = this._open$.pipe(
    switchMap((isOpen) => {
      if (isOpen) {
        return concat(of<PopoverState>('opening'), of<PopoverState>('opened').pipe(delay(SETTLE_MS)));
      }
      return concat(
        of<PopoverState>('closing'),
        of<PopoverState>('closed').pipe(
          delay(SETTLE_MS),
          tap(() => {
            if (this._hostElement.matches(':popover-open')) {
              this._hostElement.hidePopover();
            }
          }),
        ),
      );
    }),
  );

  readonly state: Signal<PopoverState> = toSignal(this._state$, {
    initialValue: 'closed' as PopoverState,
  });

  constructor() {
    effect((onCleanup) => {
      const anchor = this._anchorElement();
      if (!anchor || this.trigger() === 'contextmenu') {
        this._existingAnchorName.set(undefined);
        return;
      }
      const existing = anchor.style.getPropertyValue('anchor-name');
      if (existing && existing !== this._generatedAnchorName) {
        this._existingAnchorName.set(existing);
        return;
      }
      this._existingAnchorName.set(undefined);
      anchor.style.setProperty('anchor-name', this._generatedAnchorName);
      onCleanup(() => anchor.style.removeProperty('anchor-name'));
    });
    inject(DestroyRef).onDestroy(() => this._cursorAnchor?.remove());
  }

  open() {
    this._manual$.next(true);
  }

  close() {
    this._manual$.next(false);
  }

  toggle() {
    this._manual$.next(!this.isOpen());
  }

  /** Invisible fixed element that anchors the popover to the cursor for `contextmenu`. */
  private _ensureCursorAnchor(): HTMLElement {
    if (!this._cursorAnchor) {
      const cursorAnchor = this._document.createElement('div');
      cursorAnchor.style.position = 'fixed';
      cursorAnchor.style.width = '0';
      cursorAnchor.style.height = '0';
      cursorAnchor.style.pointerEvents = 'none';
      cursorAnchor.style.setProperty('anchor-name', this._generatedAnchorName);
      this._document.body.appendChild(cursorAnchor);
      this._cursorAnchor = cursorAnchor;
    }
    return this._cursorAnchor;
  }
}
