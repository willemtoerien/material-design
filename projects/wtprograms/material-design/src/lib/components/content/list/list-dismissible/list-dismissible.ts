import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { MdIcon } from '../../icon/icon';

/** Horizontal movement before a drag starts. */
const DRAG_SLOP = 8;
/** Fraction of the item width that must be dragged to dismiss. */
const DISMISS_THRESHOLD = 0.2;
/** Gap between the dragged item and the revealed action pill. */
const ACTION_GAP = 2;
/** Pill width at which the icon becomes visible. */
const ICON_REVEAL_WIDTH = 40;
const FLY_DURATION_MS = 200;
const COLLAPSE_DURATION_MS = 200;

@Component({
  imports: [MdIcon],
  selector: 'md-list-dismissible',
  templateUrl: 'list-dismissible.html',
  styleUrl: 'list-dismissible.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    '(pointerdown)': '_pointerDown($event)',
    '(pointermove)': '_pointerMove($event)',
    '(pointerup)': '_pointerUp($event)',
    '(pointercancel)': '_pointerCancel()',
    '(keydown)': '_keyDown($event)',
    '[attr.dragging]': '_dragging() ? "" : null',
    '[attr.dismissing]': '_dismissing() ? "" : null',
    '[attr.side]': '_side()',
  },
})
export class MdListDismissible {
  readonly icon = input('delete');
  readonly dismissed = output<void>();

  private readonly _hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly _dx = signal(0);
  protected readonly _dragging = signal(false);
  protected readonly _dismissing = signal(false);

  protected readonly _pillWidth = computed(() => Math.max(Math.abs(this._dx()) - ACTION_GAP, 0));
  protected readonly _iconVisible = computed(() => this._pillWidth() >= ICON_REVEAL_WIDTH);
  protected readonly _side = computed(() => {
    if (this._dx() === 0) return null;
    return this._dx() > 0 ? 'left' : 'right';
  });

  private _pointerId?: number;
  private _startX = 0;
  private _startY = 0;

  protected _pointerDown(event: PointerEvent) {
    if (this._dismissing() || !event.isPrimary || event.button !== 0) {
      return;
    }
    this._pointerId = event.pointerId;
    this._startX = event.clientX;
    this._startY = event.clientY;
  }

  protected _pointerMove(event: PointerEvent) {
    if (this._pointerId !== event.pointerId || this._dismissing()) {
      return;
    }
    const dx = event.clientX - this._startX;
    const dy = event.clientY - this._startY;
    if (!this._dragging()) {
      if (Math.abs(dx) < DRAG_SLOP || Math.abs(dx) <= Math.abs(dy)) {
        return;
      }
      this._dragging.set(true);
      this._hostElement.setPointerCapture(event.pointerId);
      document.getSelection()?.removeAllRanges();
    }
    this._dx.set(dx);
  }

  protected _pointerUp(event: PointerEvent) {
    if (this._pointerId !== event.pointerId) {
      return;
    }
    this._pointerId = undefined;
    if (!this._dragging()) {
      return;
    }
    this._dragging.set(false);
    this._suppressNextClick();
    if (Math.abs(this._dx()) >= this._hostElement.offsetWidth * DISMISS_THRESHOLD) {
      this.dismiss(this._dx() > 0 ? 1 : -1);
    } else {
      this._dx.set(0);
    }
  }

  protected _pointerCancel() {
    this._pointerId = undefined;
    this._dragging.set(false);
    if (!this._dismissing()) {
      this._dx.set(0);
    }
  }

  protected _keyDown(event: KeyboardEvent) {
    if (event.key === 'Delete' && !this._dismissing()) {
      event.preventDefault();
      this.dismiss(-1);
    }
  }

  /** Flies the item out, collapses the slot, and emits `dismissed`. */
  dismiss(direction: 1 | -1 = -1) {
    if (this._dismissing()) {
      return;
    }
    this._dismissing.set(true);
    const width = this._hostElement.offsetWidth;
    const height = this._hostElement.offsetHeight;
    this._dx.set(direction * (width + ACTION_GAP));
    const collapse = this._hostElement.animate(
      [
        { height: `${height}px`, opacity: 1 },
        { height: '0px', opacity: 0 },
      ],
      {
        duration: COLLAPSE_DURATION_MS,
        delay: FLY_DURATION_MS,
        easing: 'ease-in-out',
        fill: 'forwards',
      },
    );
    collapse.finished
      .then(() => this.dismissed.emit())
      .catch(() => {});
  }

  /** Swallows the click that follows a completed drag so the item is not activated. */
  private _suppressNextClick() {
    const suppress = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    this._hostElement.addEventListener('click', suppress, { capture: true, once: true });
    setTimeout(() => this._hostElement.removeEventListener('click', suppress, { capture: true }), 50);
  }
}
