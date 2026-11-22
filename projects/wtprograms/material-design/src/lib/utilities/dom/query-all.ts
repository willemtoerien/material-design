import { ElementRef, inject, PLATFORM_ID, Signal, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';

/**
 * Watches the host element for all descendants matching `selector`,
 * including elements added or removed later.
 */
export function queryAll<T extends HTMLElement>(selector: string): Signal<T[]> {
  const hostElement = inject(ElementRef).nativeElement as HTMLElement;
  if (!isPlatformBrowser(inject(PLATFORM_ID))) {
    return signal<T[]>([]).asReadonly();
  }
  return toSignal(
    new Observable<T[]>((subscriber) => {
      const emit = () => subscriber.next([...hostElement.querySelectorAll(selector)] as T[]);
      const observer = new MutationObserver(emit);
      observer.observe(hostElement, { childList: true, subtree: true });
      emit();
      return () => observer.disconnect();
    }),
    { initialValue: [] },
  );
}
