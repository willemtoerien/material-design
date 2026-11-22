import { ElementRef, inject, PLATFORM_ID, Signal, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';

/**
 * Watches the host element for a descendant matching `selector`, including
 * elements added or removed later.
 */
export function query<T extends HTMLElement>(selector: string): Signal<T | undefined> {
  const hostElement = inject(ElementRef).nativeElement as HTMLElement;
  if (!isPlatformBrowser(inject(PLATFORM_ID))) {
    return signal<T | undefined>(undefined).asReadonly();
  }
  return toSignal(
    new Observable<T | undefined>((subscriber) => {
      const emit = () => subscriber.next((hostElement.querySelector(selector) as T) ?? undefined);
      const observer = new MutationObserver(emit);
      observer.observe(hostElement, { childList: true, subtree: true });
      emit();
      return () => observer.disconnect();
    }),
    { initialValue: undefined },
  );
}
