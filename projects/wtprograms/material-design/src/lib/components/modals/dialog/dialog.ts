import {
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  viewChild,
  ViewEncapsulation,
  DOCUMENT,
} from '@angular/core';
import {
  concat,
  delay,
  distinctUntilChanged,
  filter,
  Observable,
  of,
  share,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'dialog[mdDialog]',
  templateUrl: 'dialog.html',
  styleUrl: 'dialog.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    'aria-modal': 'true',
    '[attr.attention]': 'attention() ? "" : null',
    '[attr.full-screen]': 'fullScreen() ? "" : null',
    '(cancel)': 'requireAttention$.next($event)',
    '(click)': '_click($event)',
  },
})
export class MdDialog {
  /** Prevents light dismissal; scrim clicks and Escape nudge the dialog instead. */
  readonly required = input(false);
  /** Expands the dialog to cover the whole screen. */
  readonly fullScreen = input(false);
  readonly closed = output<void>();

  readonly hostElement = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
  private readonly _document = inject(DOCUMENT);
  private readonly _platformId = inject(PLATFORM_ID);
  private readonly _manual$ = new Subject<boolean>();
  readonly container = viewChild<ElementRef<HTMLDivElement>>('container');

  readonly requireAttention$ = new Subject<Event>();
  readonly attention = toSignal(
    this.requireAttention$.pipe(
      tap((event) => {
        event.stopPropagation();
        event.preventDefault();
      }),
      filter(() => {
        if (!this.required()) {
          this.close();
          return false;
        }
        return true;
      }),
      switchMap(() => concat(of(true), of(false).pipe(delay(180)))),
    ),
    { initialValue: false },
  );

  private readonly _open$ = this._manual$.pipe(
    filter(() => isPlatformBrowser(this._platformId)),
    distinctUntilChanged(),
    switchMap((isOpen) => {
      if (isOpen) {
        this._document.body.style.overflow = 'hidden';
        this.hostElement.showModal();
        return of(true);
      }
      return this._animateClose$();
    }),
    tap((isOpen) => {
      if (!isOpen) {
        this.closed.emit();
      }
    }),
    share(),
  );

  readonly isOpen = toSignal(this._open$, { initialValue: false });

  open() {
    this._manual$.next(true);
  }

  close() {
    this._manual$.next(false);
  }

  toggle() {
    this._manual$.next(!this.isOpen());
  }

  protected _click(event: Event) {
    const target = event.target as HTMLElement;
    if (target.closest?.('[mdDialogDismiss]')) {
      this.close();
    }
  }

  private _animateClose$() {
    return new Observable<boolean>((subscriber) => {
      this.hostElement.setAttribute('closing', '');
      const container = this.container()?.nativeElement;
      let done = false;

      const finish = () => {
        if (done) return;
        done = true;
        container?.removeEventListener('transitionend', onEnd);
        clearTimeout(fallback);
        this.hostElement.removeAttribute('closing');
        this.hostElement.close();
        this._document.body.style.overflow = '';
        subscriber.next(false);
        subscriber.complete();
      };

      const onEnd = () => finish();
      container?.addEventListener('transitionend', onEnd);
      const fallback = setTimeout(finish, 500);

      return () => {
        if (!done) finish();
      };
    });
  }
}

@Directive({
  selector: `
    [mdDialogIcon], md-dialog-headline, md-dialog-supporting-text,
    md-dialog-body, md-dialog-actions
  `,
})
export class MdDialogElement {}
