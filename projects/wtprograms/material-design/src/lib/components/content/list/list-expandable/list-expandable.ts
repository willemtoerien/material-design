import {
  Component,
  contentChild,
  effect,
  ElementRef,
  model,
  ViewEncapsulation,
} from '@angular/core';
import { MdListItem } from '../list-item/list-item';

@Component({
  selector: 'md-list-expandable',
  templateUrl: 'list-expandable.html',
  styleUrl: 'list-expandable.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    '[attr.expanded]': 'expanded() ? "" : null',
  },
})
export class MdListExpandable {
  readonly expanded = model(false);
  private readonly _header = contentChild(MdListItem, { read: ElementRef });

  constructor() {
    effect((onCleanup) => {
      const header = this._header()?.nativeElement as HTMLElement | undefined;
      if (!header) {
        return;
      }
      const toggle = () => this.expanded.update((expanded) => !expanded);
      const keyDown = (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggle();
        }
      };
      header.addEventListener('click', toggle);
      const isNativelyFocusable = header.tagName === 'BUTTON' || header.tagName === 'A';
      if (!isNativelyFocusable) {
        header.setAttribute('role', 'button');
        header.setAttribute('tabindex', '0');
        header.addEventListener('keydown', keyDown);
      }
      onCleanup(() => {
        header.removeEventListener('click', toggle);
        header.removeEventListener('keydown', keyDown);
      });
    });

    effect(() => {
      const header = this._header()?.nativeElement as HTMLElement | undefined;
      header?.setAttribute('aria-expanded', String(this.expanded()));
    });
  }
}
