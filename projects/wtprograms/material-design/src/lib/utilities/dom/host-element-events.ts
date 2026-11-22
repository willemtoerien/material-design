import { merge, fromEvent } from 'rxjs';

export function hostElementEvents$(hostElement: HTMLElement, ...events: string[]) {
  return merge(...events.map((e) => fromEvent<Event>(hostElement, e)));
}
