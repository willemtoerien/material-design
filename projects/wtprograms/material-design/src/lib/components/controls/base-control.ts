import { Component, ElementRef, input, model } from '@angular/core';
import { ValidationError } from '@angular/forms/signals';
import {
  asyncScheduler,
  filter,
  fromEvent,
  map,
  merge,
  Observable,
  observeOn,
  switchMap,
  tap,
} from 'rxjs';

@Component({ template: '' })
export abstract class MdBaseControl {
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touched = model(false);
  readonly disabled = model(false);
  readonly invalid = input(false);
  readonly dirty = input(false);
  readonly required = input(false);
  readonly showRequired = input(false);

  mapfocused() {
    return (
      source: Observable<
        HTMLElement | undefined | null | ElementRef<HTMLElement | undefined | null>
      >,
    ) =>
      source.pipe(
        map((element) => (element instanceof ElementRef ? element.nativeElement : element)),
        filter((x) => !!x),
        switchMap((element) =>
          merge(fromEvent<FocusEvent>(element, 'focus'), fromEvent<FocusEvent>(element, 'blur')),
        ),
        observeOn(asyncScheduler),
        tap((event) => {
          if (event.type === 'blur') this.touched.set(true);
        }),
        map((event) => event.type === 'focus'),
      );
  }
}
