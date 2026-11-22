import { inject, ElementRef, untracked, Signal, isSignal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { map, observeOn, asyncScheduler, Observable, switchMap, of, startWith } from 'rxjs';
import { hostElementEvents$ } from './host-element-events';

const EVENTS = ['focus', 'blur', 'focusin', 'focusout'];

export function isFocused$(element: HTMLElement, focusVisible?: Observable<boolean>) {
  return hostElementEvents$(element, ...EVENTS).pipe(
    switchMap((event) => {
      if (focusVisible) {
        return focusVisible.pipe(map((focusVisible) => ({ event, focusVisible })));
      } else {
        return of({ event, focusVisible: false });
      }
    }),
    map(({ event, focusVisible }) =>
      untracked(
        () =>
          (event.type === 'focusin' && !focusVisible) ||
          (focusVisible && element?.matches(':focus-visible')),
      ),
    ),
    observeOn(asyncScheduler),
  );
}

export interface IsFocusedOptions {
  readonly target?: Signal<HTMLElement | null | undefined>;
  readonly focusVisible?: Observable<boolean> | Signal<boolean>;
}

export function isFocused(options: IsFocusedOptions = {}) {
  let focusVisible = options.focusVisible;
  if (isSignal(focusVisible)) {
    focusVisible = toObservable(focusVisible);
  }
  const target$ = options.target
    ? toObservable(options.target)
    : of(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
  return toSignal(
    target$.pipe(
      switchMap((element) =>
        element ? isFocused$(element, focusVisible).pipe(startWith(false)) : of(false),
      ),
    ),
    { initialValue: false },
  );
}
