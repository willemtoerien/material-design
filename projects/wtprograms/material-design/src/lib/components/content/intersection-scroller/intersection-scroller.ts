import {
  Component,
  effect,
  ElementRef,
  inject,
  model,
  PLATFORM_ID,
  ViewEncapsulation,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, map, of, switchMap } from 'rxjs';
import { intersection$ } from '../../../utilities/dom/intersection';
import { queryAll } from '../../../utilities/dom/query-all';

/**
 * A horizontal pager: each child fills the scroller and the two-way
 * `intersectingChildIndex` scrolls the matching child into view while
 * making the other children inert.
 */
@Component({
  selector: 'md-intersection-scroller',
  template: '<ng-content />',
  styleUrl: 'intersection-scroller.css',
  encapsulation: ViewEncapsulation.None,
})
export class MdIntersectionScroller {
  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _platformId = inject(PLATFORM_ID);

  readonly children = queryAll(':scope > *');
  private readonly _children$ = toObservable(this.children);

  private readonly _intersection$ = this._children$.pipe(
    switchMap((children) =>
      children.length === 0
        ? of([])
        : combineLatest(
            children.map((child) => intersection$(child, this._platformId, { threshold: 0.5 })),
          ),
    ),
  );

  /** The child currently intersecting at least half of the scrollport. */
  readonly intersectingChild = toSignal(
    this._intersection$.pipe(
      map(
        (entries) =>
          (entries.find((entry) => entry.isIntersecting)?.target as HTMLElement) ?? undefined,
      ),
    ),
  );

  readonly intersectingChildIndex = model(0);

  constructor() {
    effect(() => {
      const index = this.intersectingChildIndex();
      const children = this.children();
      if (children.length === 0) {
        return;
      }
      const clampedIndex = Math.max(0, Math.min(index, children.length - 1));

      children.forEach((child, childIndex) => {
        if (childIndex === clampedIndex) {
          child.removeAttribute('inert');
        } else {
          child.setAttribute('inert', '');
        }
      });

      children[clampedIndex].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
      // Update the index in case it was clamped.
      if (clampedIndex !== index) {
        this.intersectingChildIndex.set(clampedIndex);
      }
    });
  }
}
