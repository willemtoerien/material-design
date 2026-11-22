import {
  Component,
  contentChildren,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  model,
  PLATFORM_ID,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MdStepperItem } from './stepper-item';
import { MdStepperPane } from './stepper-pane';

/**
 * A step-by-step flow: numbered step items with associated content panes.
 *
 * Vertical (default) interleaves panes under their items with connecting
 * lines; `horizontal` renders items in a header row and pages the panes.
 */
@Component({
  selector: 'md-stepper',
  templateUrl: 'stepper.html',
  styleUrl: 'stepper.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.horizontal]': 'horizontal() ? "" : null',
  },
})
export class MdStepper {
  readonly horizontal = input(false);
  readonly selectedIndex = model(0);

  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _document = inject(DOCUMENT);
  private readonly _platformId = inject(PLATFORM_ID);

  readonly items = contentChildren(MdStepperItem);
  readonly panes = contentChildren(MdStepperPane);
  readonly header = viewChild.required<ElementRef<HTMLDivElement>>('header');
  readonly body = viewChild.required<ElementRef<HTMLDivElement>>('body');

  constructor() {
    // Assign step numbers (SSR-safe).
    effect(() => {
      this.items().forEach((item, index) => item.stepIndex.set(index + 1));
    });

    // Layout: place items, panes, and separators (client-only).
    effect((onCleanup) => {
      const isHorizontal = this.horizontal();
      const items = this.items();
      const panes = this.panes();

      if (!isPlatformBrowser(this._platformId)) {
        return;
      }

      const header = this.header().nativeElement;
      const body = this.body().nativeElement;

      this.hostElement.querySelectorAll('.md-stepper--separator').forEach((el) => el.remove());

      if (isHorizontal) {
        // Horizontal: items + separators in the header, panes in the body.
        items.forEach((item, index) => {
          header.appendChild(item.hostElement);
          if (index < items.length - 1) {
            const separator = this._document.createElement('hr');
            separator.className = 'md-stepper--separator';
            header.appendChild(separator);
          }
        });
        panes.forEach((pane) => body.appendChild(pane.hostElement));
      } else {
        // Vertical: interleave items, panes, and separators in the header.
        items.forEach((item, index) => {
          header.appendChild(item.hostElement);
          const pane = panes.find((candidate) => candidate.item() === item);
          if (pane) {
            header.appendChild(pane.hostElement);
          }
          if (index < items.length - 1) {
            const separator = this._document.createElement('hr');
            separator.className = 'md-stepper--separator';
            header.appendChild(separator);
          }
        });
      }

      onCleanup(() => {
        this.hostElement.querySelectorAll('.md-stepper--separator').forEach((el) => el.remove());
      });
    });

    // Item clicks select the step (client-only).
    effect((onCleanup) => {
      const items = this.items();
      if (!isPlatformBrowser(this._platformId)) {
        return;
      }
      const cleanups: (() => void)[] = [];
      items.forEach((item, index) => {
        const handler = () => this.selectedIndex.set(index);
        item.hostElement.addEventListener('click', handler);
        cleanups.push(() => item.hostElement.removeEventListener('click', handler));
      });
      onCleanup(() => cleanups.forEach((cleanup) => cleanup()));
    });

    // Selection state and pane visibility (SSR-safe).
    effect(() => {
      const index = this.selectedIndex();
      const items = this.items();
      const panes = this.panes();
      const isHorizontal = this.horizontal();

      if (items.length === 0) {
        return;
      }

      items.forEach((item, itemIndex) => {
        item.selectedDirective.mdSelected.set(itemIndex === index);
      });

      panes.forEach((pane) => {
        const paneIndex = items.findIndex((item) => item === pane.item());
        const isSelected = paneIndex === index;

        // Non-selected panes are hidden (or collapsed) and inert.
        if (isSelected) {
          pane.hostElement.removeAttribute('inert');
        } else {
          pane.hostElement.setAttribute('inert', '');
        }
        if (isHorizontal) {
          pane.hostElement.removeAttribute('open');
        } else if (isSelected) {
          pane.hostElement.setAttribute('open', '');
        } else {
          pane.hostElement.removeAttribute('open');
        }
      });

      // Horizontal: page the body to the selected pane (client-only).
      if (isHorizontal && isPlatformBrowser(this._platformId) && panes.length > 0) {
        const body = this.body().nativeElement;
        const scrollLeft = index * body.offsetWidth;
        body.scrollTo({ left: this._isRtl() ? -scrollLeft : scrollLeft, behavior: 'smooth' });
      }
    });

    // Re-snap the horizontal scroll position on resize (client-only).
    effect((onCleanup) => {
      if (!isPlatformBrowser(this._platformId) || !this.horizontal()) {
        return;
      }
      const handler = () => {
        const body = this.body().nativeElement;
        const scrollLeft = this.selectedIndex() * body.offsetWidth;
        body.scrollTo({ left: this._isRtl() ? -scrollLeft : scrollLeft, behavior: 'instant' });
      };
      window.addEventListener('resize', handler);
      onCleanup(() => window.removeEventListener('resize', handler));
    });
  }

  next() {
    this.selectedIndex.set(Math.min(this.selectedIndex() + 1, this.items().length - 1));
  }

  previous() {
    this.selectedIndex.set(Math.max(this.selectedIndex() - 1, 0));
  }

  private _isRtl(): boolean {
    return getComputedStyle(this.hostElement).direction === 'rtl';
  }
}
