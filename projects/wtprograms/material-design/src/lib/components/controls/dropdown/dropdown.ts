import {
  Component,
  computed,
  contentChildren,
  effect,
  ElementRef,
  input,
  model,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { MdField, MdFieldElement, FieldVariant } from '../field/field';
import { MdIcon } from '../../content/icon/icon';
import { MdList } from '../../content/list/list';
import { MdListContainer } from '../../content/list/list-container/list-container';
import { MdPopover } from '../../popovers/popover/popover';
import { MdBaseControl } from '../base-control';
import { MdValue } from '../../../directives/value';

@Component({
  selector: 'md-dropdown',
  templateUrl: 'dropdown.html',
  styleUrl: 'dropdown.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdField, MdFieldElement, MdPopover, MdList, MdListContainer, MdIcon],
  host: {
    role: 'combobox',
    '[attr.aria-expanded]': 'popover()?.state() === "opening" || popover()?.state() === "opened"',
    'aria-haspopup': 'listbox',
  },
})
export class MdDropdown<T> extends MdBaseControl implements FormValueControl<T | undefined> {
  readonly value = model<T>();
  readonly variant = input<FieldVariant>('filled');
  readonly label = input<string>();
  readonly supportingText = input<string>();
  readonly popover = viewChild(MdPopover);

  readonly button = viewChild<ElementRef<HTMLButtonElement>>('fieldButton');

  readonly values = contentChildren(MdValue<T>);

  private readonly _focused = toSignal(toObservable(this.button).pipe(this.mapfocused()), {
    initialValue: false,
  });

  readonly populated = computed(() => {
    if (this.value()) return true;
    const state = this.popover()?.state();
    if (state === 'opening' || state === 'opened') return true;
    return this._focused();
  });

  constructor() {
    super();
    // Selecting an option sets the value and closes the popover.
    effect((onCleanup) => {
      const values = this.values();
      const listeners: [HTMLElement, () => void][] = [];
      for (const value of values) {
        const handler = () => {
          this.value.set(value.mdValue());
          this.popover()?.close();
        };
        value.hostElement.addEventListener('click', handler);
        listeners.push([value.hostElement, handler]);
      }
      onCleanup(() => {
        for (const [element, handler] of listeners) {
          element.removeEventListener('click', handler);
        }
      });
    });
  }
}
