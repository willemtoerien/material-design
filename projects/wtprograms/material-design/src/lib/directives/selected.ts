import { computed, Directive, model } from '@angular/core';

@Directive({
  selector: '[mdSelected]',
  host: {
    '[attr.selected]': '_isSelected()',
  },
})
export class MdSelected {
  readonly mdSelected = model<boolean>();
  private readonly _isSelected = computed(() => this.mdSelected() === undefined ? null : this.mdSelected());
}
