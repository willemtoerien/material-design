import { map, observeOn, asyncScheduler, of, startWith, switchMap } from 'rxjs';
import { hostElementEvents$ } from './host-element-events';
import { inject, ElementRef, Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

const EVENTS = ['pointerenter', 'pointerleave', 'pointercancel'];

export function isHovered$(element: HTMLElement) {
  return hostElementEvents$(element, ...EVENTS).pipe(
    map(
      (event) => event.type === 'pointerenter' && (event as PointerEvent).pointerType !== 'touch',
    ),
    observeOn(asyncScheduler),
  );
}

export function isHovered(target?: Signal<HTMLElement | null | undefined>) {
  const target$ = target
    ? toObservable(target)
    : of(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
  return toSignal(
    target$.pipe(
      switchMap((element) => (element ? isHovered$(element).pipe(startWith(false)) : of(false))),
    ),
    { initialValue: false },
  );
}
