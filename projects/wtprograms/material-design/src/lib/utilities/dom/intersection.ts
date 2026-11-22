import { ElementRef } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { EMPTY, Observable } from 'rxjs';

/** Emits the element's intersection entries, starting with the initial state. */
export function intersection$(
  element: HTMLElement | ElementRef<HTMLElement>,
  platformId: Object,
  init?: IntersectionObserverInit,
): Observable<IntersectionObserverEntry> {
  const target = element instanceof ElementRef ? element.nativeElement : element;
  if (isPlatformServer(platformId)) {
    return EMPTY;
  }
  return new Observable<IntersectionObserverEntry>((subscriber) => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        subscriber.next(entry);
      }
    }, init);
    observer.observe(target);
    return () => observer.disconnect();
  });
}
