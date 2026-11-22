import {
  Component,
  computed,
  contentChildren,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { MdPopover, PopoverPositionArea, PopoverTrigger } from '../popover/popover';
import { MdList } from '../../content/list/list';
import { MdListItem } from '../../content/list/list-item/list-item';

@Component({
  selector: 'md-menu',
  templateUrl: 'menu.html',
  styleUrl: 'menu.css',
  imports: [MdPopover, MdList],
  encapsulation: ViewEncapsulation.None,
  host: {
    '(click)': '_click($event)',
  },
})
export class MdMenu {
  /** Trigger element that opens the menu. Defaults to the parent element. */
  readonly for = input<HTMLElement | undefined>();
  readonly area = input<PopoverPositionArea>('block-end');
  readonly trigger = input<PopoverTrigger>('click');

  private readonly _hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly popover = viewChild.required(MdPopover);
  private readonly _childMenus = contentChildren(MdMenu, { descendants: true });
  private readonly _items = contentChildren(MdListItem, { descendants: true });

  protected readonly _triggerElement = computed(
    () => this.for() ?? this._hostElement.parentElement ?? undefined,
  );

  /** True when this menu is a submenu anchored to a list item of a parent menu. */
  protected readonly _isTriggerListItem = computed(() => {
    const element = this._triggerElement();
    return !!element && (element.tagName === 'MD-LIST-ITEM' || element.hasAttribute('mdListItem'));
  });

  constructor() {
    // Close submenus when this menu closes.
    effect(() => {
      if (this.popover().isOpen()) {
        return;
      }
      for (const child of this._childMenus()) {
        if (child.popover().isOpen()) {
          child.popover().close();
        }
      }
    });

    // Menu item semantics.
    effect(() => {
      const submenuTriggers = this._childMenus().map((child) => child._triggerElement());
      for (const item of this._items()) {
        item.hostElement.setAttribute('role', 'menuitem');
        if (submenuTriggers.includes(item.hostElement)) {
          item.hostElement.setAttribute('aria-haspopup', 'menu');
        }
      }
    });
  }

  /** Closes the menu when an item that is not a submenu trigger is activated. */
  protected _click(event: Event) {
    const item = (event.target as HTMLElement).closest?.('md-list-item, [mdListItem]');
    if (!item) {
      return;
    }
    const isSubmenuTrigger = this._childMenus().some(
      (child) => child._triggerElement() === item,
    );
    if (!isSubmenuTrigger) {
      this.popover().close();
    }
  }

  open() {
    this.popover().open();
  }

  close() {
    this.popover().close();
  }

  toggle() {
    this.popover().toggle();
  }
}
