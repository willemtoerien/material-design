import { ElementRef } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { EMPTY, Observable } from 'rxjs';

/** Emits the element's bounding rect initially and whenever it resizes. */
export function rect$(
  element: HTMLElement | ElementRef<HTMLElement>,
  platformId: Object,
): Observable<DOMRect> {
  const target = element instanceof ElementRef ? element.nativeElement : element;
  if (isPlatformServer(platformId)) {
    return EMPTY;
  }
  return new Observable<DOMRect>((subscriber) => {
    const observer = new ResizeObserver(() => subscriber.next(target.getBoundingClientRect()));
    observer.observe(target);
    subscriber.next(target.getBoundingClientRect());
    return () => observer.disconnect();
  });
}
