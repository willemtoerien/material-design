import { computed, Signal } from '@angular/core';

export type GetSetSignal<T> = Signal<T> & { set(value: T): void };

/** A computed signal with a custom setter. */
export function getSet<T>(get: () => T, set: (value: T) => void): GetSetSignal<T> {
  const result = computed(get) as GetSetSignal<T>;
  result.set = set;
  return result;
}
