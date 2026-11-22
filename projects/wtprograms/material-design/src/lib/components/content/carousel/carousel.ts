import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  contentChildren,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { MdCarouselItem } from './carousel-item';

export type CarouselLayout = 'multi-browse' | 'hero' | 'uncontained';

/** M3 spec: small carousel items are 40-56dp wide. */
const SMALL_WIDTH = 56;
/** Minimum pointer travel in px before a mouse gesture becomes a drag. */
const DRAG_THRESHOLD = 4;
/** Minimum ms between wheel-driven item steps. */
const WHEEL_INTERVAL_MS = 150;

/**
 * An M3 carousel: a snapping, horizontally scrollable collection of items
 * that squish to a small preview size at the trailing edge.
 *
 * Works with touch scrolling, mouse dragging, the mouse wheel, tapping an
 * item to scroll it into view, and arrow keys.
 */
@Component({
  selector: 'md-carousel',
  template: '<ng-content />',
  styleUrl: 'carousel.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'list',
    tabindex: '0',
    'aria-roledescription': 'carousel',
    '[attr.layout]': 'layout()',
    '[attr.vertical]': 'vertical() ? "" : null',
    '[class.md-carousel--dragging]': '_dragging()',
    '(scroll)': '_onScroll()',
    '(pointerdown)': '_pointerDown($event)',
    '(pointermove)': '_pointerMove($event)',
    '(pointerup)': '_pointerEnd($event)',
    '(pointercancel)': '_pointerEnd($event)',
    '(click)': '_click($event)',
    '(wheel)': '_wheel($event)',
    '(keydown)': '_keyDown($event)',
  },
})
export class MdCarousel {
  readonly layout = input<CarouselLayout>('multi-browse');
  /** Scrolls on the block (vertical) axis instead of the inline axis. */
  readonly vertical = input(false);

  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _platformId = inject(PLATFORM_ID);

  private readonly _items = contentChildren(MdCarouselItem, { read: ElementRef });
  private readonly _itemElements = computed<HTMLElement[]>(() =>
    this._items().map((ref) => ref.nativeElement),
  );

  protected readonly _dragging = signal(false);

  #pointerId?: number;
  #dragStartX = 0;
  #dragStartScroll = 0;
  #dragMoved = false;
  #lastWheel = 0;

  constructor() {
    afterNextRender(() => this._updateSizes());

    // Re-size when the items, layout, or orientation change.
    effect(() => {
      this._itemElements();
      this.layout();
      this.vertical();
      if (isPlatformBrowser(this._platformId)) {
        this._updateSizes();
      }
    });

    // Re-size when the carousel itself resizes.
    effect((onCleanup) => {
      if (!isPlatformBrowser(this._platformId)) {
        return;
      }
      const observer = new ResizeObserver(() => this._updateSizes());
      observer.observe(this.hostElement);
      onCleanup(() => observer.disconnect());
    });
  }

  /** Scrolls the item at `index` to the start of the carousel. */
  scrollToItem(index: number, behavior: ScrollBehavior = 'smooth') {
    const count = this._itemElements().length;
    const clamped = Math.max(0, Math.min(index, count - 1));
    this._scrollTo(clamped * this._unit(), behavior);
  }

  next() {
    this.scrollToItem(this._leadingIndex() + 1);
  }

  previous() {
    this.scrollToItem(this._leadingIndex() - 1);
  }

  /** Whether the carousel scrolls on the block (vertical) axis. */
  private _vertical(): boolean {
    return this.vertical();
  }

  private _scrollPos(): number {
    return this._vertical() ? this.hostElement.scrollTop : this.hostElement.scrollLeft;
  }

  private _scrollTo(position: number, behavior: ScrollBehavior) {
    this.hostElement.scrollTo(
      this._vertical() ? { top: position, behavior } : { left: position, behavior },
    );
  }

  /** The scrollport size on the scroll axis, in px. */
  private _viewportSize(): number {
    return this._vertical() ? this.hostElement.clientHeight : this.hostElement.clientWidth;
  }

  /** The full item size on the scroll axis for the current layout, in px. */
  private _fullSize(): number {
    switch (this.layout()) {
      case 'uncontained': {
        const first = this._itemElements()[0];
        return (this._vertical() ? first?.offsetHeight : first?.offsetWidth) ?? 256;
      }
      case 'hero':
        return Math.max(this._viewportSize() - SMALL_WIDTH - this._gap(), SMALL_WIDTH);
      default:
        return Math.min(Math.max(this._viewportSize() * 0.45, 160), 288);
    }
  }

  private _gap(): number {
    const style = getComputedStyle(this.hostElement);
    return parseFloat(this._vertical() ? style.rowGap : style.columnGap) || 8;
  }

  /** Distance between the starts of two adjacent full-size items. */
  private _unit(): number {
    return this._fullSize() + this._gap();
  }

  /** Index of the item currently snapped to the start of the scrollport. */
  private _leadingIndex(): number {
    return Math.round(this._scrollPos() / this._unit());
  }

  /**
   * Sizes each item from the scroll position: items shrink to the small
   * size as they reach the trailing edge and grow as they scroll in.
   *
   * Items are placed on a virtual grid of full-size slots; the size lost to
   * shrinking is re-added as an end margin on the last item so the total
   * scroll range stays constant and the end is always reachable.
   */
  protected _updateSizes() {
    const items = this._itemElements();
    const vertical = this._vertical();
    const sizeProperty = vertical ? 'height' : 'width';
    if (this.layout() === 'uncontained') {
      for (const item of items) {
        item.style.width = '';
        item.style.height = '';
        item.style.removeProperty('--_md-carousel-label-opacity');
      }
      this.hostElement.style.setProperty('--_md-carousel-end-spacer', '0px');
      return;
    }
    const viewport = this._viewportSize();
    if (viewport === 0 || items.length === 0) {
      return;
    }
    const unit = this._unit();
    const full = this._fullSize();
    const scrollPos = this._scrollPos();
    let deficit = 0;
    for (let index = 0; index < items.length; index++) {
      const item = items[index];
      // Space remaining from the item's virtual slot to the trailing edge.
      const remaining = viewport - (index * unit - scrollPos);
      const size = Math.max(SMALL_WIDTH, Math.min(full, remaining));
      deficit += full - size;
      item.style[sizeProperty] = `${size}px`;
      item.style[vertical ? 'width' : 'height'] = '';
      const grown = (size - SMALL_WIDTH) / Math.max(full - SMALL_WIDTH, 1);
      const labelOpacity = Math.max(0, Math.min(1, (grown - 0.3) / 0.7));
      item.style.setProperty('--_md-carousel-label-opacity', labelOpacity.toFixed(3));
    }
    // Keep the total scroll range constant despite shrunken items; the
    // spacer is a real flex item (::after) so it counts as scroll overflow.
    const spacer = Math.max(deficit - this._gap(), 0);
    this.hostElement.style.setProperty('--_md-carousel-end-spacer', `${spacer}px`);
  }

  protected _onScroll() {
    this._updateSizes();
  }

  protected _pointerDown(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || event.button !== 0) {
      return;
    }
    this.#pointerId = event.pointerId;
    this.#dragStartX = this._vertical() ? event.clientY : event.clientX;
    this.#dragStartScroll = this._scrollPos();
    this.#dragMoved = false;
  }

  protected _pointerMove(event: PointerEvent) {
    if (this.#pointerId !== event.pointerId) {
      return;
    }
    const position = this._vertical() ? event.clientY : event.clientX;
    const delta = position - this.#dragStartX;
    if (!this.#dragMoved && Math.abs(delta) < DRAG_THRESHOLD) {
      return;
    }
    if (!this.#dragMoved) {
      this.#dragMoved = true;
      this._dragging.set(true);
      this.hostElement.setPointerCapture(event.pointerId);
    }
    if (this._vertical()) {
      this.hostElement.scrollTop = this.#dragStartScroll - delta;
    } else {
      this.hostElement.scrollLeft = this.#dragStartScroll - delta;
    }
  }

  protected _pointerEnd(event: PointerEvent) {
    if (this.#pointerId !== event.pointerId) {
      return;
    }
    this.#pointerId = undefined;
    if (this.#dragMoved) {
      this._dragging.set(false);
      this.scrollToItem(this._leadingIndex());
    }
  }

  protected _click(event: MouseEvent) {
    // Suppress the click that ends a mouse drag.
    if (this.#dragMoved) {
      this.#dragMoved = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    // Tapping an item that is not at the leading edge scrolls it into view.
    const item = (event.target as HTMLElement).closest?.('md-carousel-item');
    if (!(item instanceof HTMLElement)) {
      return;
    }
    const index = this._itemElements().indexOf(item);
    if (index >= 0 && index !== this._leadingIndex()) {
      this.scrollToItem(index);
    }
  }

  protected _wheel(event: WheelEvent) {
    // Vertical wheel steps one item; horizontal (trackpad) scrolls natively.
    if (event.deltaX !== 0 || event.deltaY === 0) {
      return;
    }
    event.preventDefault();
    const now = Date.now();
    if (now - this.#lastWheel < WHEEL_INTERVAL_MS) {
      return;
    }
    this.#lastWheel = now;
    if (event.deltaY > 0) {
      this.next();
    } else {
      this.previous();
    }
  }

  protected _keyDown(event: KeyboardEvent) {
    const nextKey = this._vertical() ? 'ArrowDown' : 'ArrowRight';
    const previousKey = this._vertical() ? 'ArrowUp' : 'ArrowLeft';
    if (event.key === nextKey) {
      event.preventDefault();
      this.next();
    } else if (event.key === previousKey) {
      event.preventDefault();
      this.previous();
    }
  }
}

/** Label text overlaid on the bottom of a carousel item; fades as the item shrinks. */
@Directive({
  selector: '[mdCarouselLabel]',
})
export class MdCarouselLabel {}
