import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  contentChildren,
  effect,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, filter, share, Subject, tap } from 'rxjs';
import { MdButtonType } from '../../../directives/button-type';
import { MdButton } from '../../buttons/button/button';
import { MdIconButton } from '../../buttons/icon-button/icon-button';
import { MdRipple } from '../../overlays/ripple/ripple';
import { MdTint } from '../../overlays/tint/tint';

/** Matches the longest CSS closing transition duration (--duration-exp-default-spatial). */
const CLOSE_TRANSITION_MS = 500;

@Component({
  selector: 'md-snackbar, button[mdSnackbar], a[mdSnackbar]',
  templateUrl: 'snackbar.html',
  styleUrl: 'snackbar.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdTint, MdRipple],
  hostDirectives: [
    {
      directive: MdButtonType,
      inputs: ['mdButtonType: type'],
    },
  ],
  host: {
    role: 'status',
    'aria-live': 'polite',
    tabindex: '-1',
    '[attr.popover]': 'anchored() ? null : "manual"',
    '[attr.anchored]': 'anchored() ? "" : null',
    '[attr.multiline]': 'multiline() ? "" : null',
    '[attr.disable-close-animation]': 'disableCloseAnimation() ? "" : null',
    '(touchstart)': 'touchStart($event)',
    '(touchmove)': 'touchMove($event)',
    '(touchend)': 'touchEnd()',
    '(click)': 'click()',
  },
})
export class MdSnackbar {
  readonly multiline = input(false);
  /** Renders the snackbar inline in normal document flow instead of as a fixed, bottom-centered popover. */
  readonly anchored = input(false);
  /** Milliseconds before the snackbar auto-closes while open. `0` disables auto-dismiss. */
  readonly autoDismiss = input(0);
  readonly closed = output<void>();

  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _platformId = inject(PLATFORM_ID);

  readonly buttons = contentChildren(MdButton);
  readonly iconButtons = contentChildren(MdIconButton, { read: ElementRef });
  private readonly _actionElements = computed<HTMLElement[]>(() => [
    ...this.buttons().map((button) => button.hostElement),
    ...this.iconButtons().map((ref) => ref.nativeElement),
  ]);

  readonly disableCloseAnimation = signal(false);

  readonly interactive = this.hostElement.tagName === 'BUTTON' || this.hostElement.tagName === 'A';

  private readonly _manual$ = new Subject<boolean>();
  private readonly _open$ = this._manual$.pipe(
    filter(() => isPlatformBrowser(this._platformId)),
    distinctUntilChanged(),
    tap((isOpen) => {
      if (this.anchored()) {
        this.hostElement.toggleAttribute('data-open', isOpen);
        if (!isOpen) {
          this.hostElement.style.transition = '';
          this.hostElement.style.transform = '';
        }
      } else if (isOpen) {
        this.hostElement.showPopover();
      } else {
        this.hostElement.hidePopover();
        this.hostElement.style.transition = '';
        this.hostElement.style.transform = '';
      }
    }),
    share(),
  );

  readonly isOpen = toSignal(this._open$, { initialValue: false });

  #startX = 0;
  #currentX = 0;
  #translateX = 0;
  #wasOpen = false;

  constructor() {
    // Any projected action button dismisses the snackbar when clicked.
    effect((onCleanup) => {
      const elements = this._actionElements();
      const handler = () => this.close();
      for (const element of elements) {
        element.addEventListener('click', handler);
      }
      onCleanup(() => {
        for (const element of elements) {
          element.removeEventListener('click', handler);
        }
      });
    });

    effect((onCleanup) => {
      const isOpen = this.isOpen();
      if (isOpen) {
        const duration = this.autoDismiss();
        if (duration > 0) {
          const timer = setTimeout(() => this.close(), duration);
          onCleanup(() => clearTimeout(timer));
        }
      } else if (this.#wasOpen) {
        const timer = setTimeout(() => this.closed.emit(), CLOSE_TRANSITION_MS);
        onCleanup(() => clearTimeout(timer));
      }
      this.#wasOpen = isOpen;
    });
  }

  open() {
    this.disableCloseAnimation.set(false);
    this._manual$.next(true);
  }

  close() {
    this._manual$.next(false);
  }

  toggle() {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  protected touchStart(event: TouchEvent) {
    event.preventDefault();
    this.#startX = event.touches[0].clientX;
  }

  protected touchMove(event: TouchEvent) {
    event.preventDefault();
    this.#currentX = event.touches[0].clientX;
    this.#translateX = this.#currentX - this.#startX;
    this.hostElement.style.transition = 'none';
    this.hostElement.style.transform = `translateX(${this.#translateX}px)`;
  }

  protected touchEnd() {
    const percentage = Math.abs(this.#translateX) / this.hostElement.offsetWidth;
    if (percentage > 0.35 && this.#startX !== 0) {
      const direction = this.#translateX < 0 ? '-150%' : '150%';
      this.hostElement.style.transition = '';
      this.hostElement.style.transform = `translateX(${direction})`;
      this.disableCloseAnimation.set(true);
      setTimeout(() => {
        this.#startX = 0;
        this.#currentX = 0;
        this.#translateX = 0;
        this.close();
      }, 150);
    } else {
      this.hostElement.style.transition = '';
      this.hostElement.style.transform = '';
    }
  }

  protected click() {
    if (this.interactive) {
      this.close();
    }
  }
}
