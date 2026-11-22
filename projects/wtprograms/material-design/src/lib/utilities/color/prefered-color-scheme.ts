import { isPlatformServer } from '@angular/common';
import { fromEvent, map, Observable, of, startWith } from 'rxjs';
import { ColorScheme } from './color-scheme';
import { inject, PLATFORM_ID, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

export function preferedColorScheme$(platformId: Object): Observable<ColorScheme> {
  if (isPlatformServer(platformId)) return of('light');
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  return fromEvent<MediaQueryListEvent>(query, 'change').pipe(
    map((q) => (q.matches ? 'dark' : 'light')),
    startWith((query.matches ? 'dark' : 'light') as ColorScheme),
  );
}

export function injectPreferedColorScheme(): Signal<ColorScheme> {
  const platformId = inject(PLATFORM_ID);
  return toSignal(preferedColorScheme$(platformId), { initialValue: 'light' });
}
