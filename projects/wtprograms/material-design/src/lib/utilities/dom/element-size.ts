import { ElementRef, inject, PLATFORM_ID, Signal, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Observable, of, switchMap } from 'rxjs';

export type ElementSize = {
  readonly width: number;
  readonly height: number;
};

const INITIAL_SIZE: ElementSize = { width: 0, height: 0 };

export function elementSize$(element: Element): Observable<ElementSize> {
  return new Observable<ElementSize>((subscriber) => {
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[entries.length - 1].contentRect;
      subscriber.next({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  });
}

export function elementSize(target?: Signal<Element | null | undefined>): Signal<ElementSize> {
  const hostElement = inject(ElementRef).nativeElement as Element;
  if (!isPlatformBrowser(inject(PLATFORM_ID))) {
    return signal(INITIAL_SIZE).asReadonly();
  }
  const target$ = target ? toObservable(target) : of(hostElement);
  return toSignal(
    target$.pipe(switchMap((element) => (element ? elementSize$(element) : of(INITIAL_SIZE)))),
    { initialValue: INITIAL_SIZE },
  );
}
