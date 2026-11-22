import { Component, input, model, signal, ViewEncapsulation } from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import { FormValueControl } from '@angular/forms/signals';
import { filter } from 'rxjs';
import { MdIcon } from '../../content/icon/icon';
import { MdButton } from '../../buttons/button/button';
import { MdButtonGroup } from '../../buttons/button-group/button-group';
import { MdIconButton } from '../../buttons/icon-button/icon-button';
import { MdBaseControl } from '../base-control';

@Component({
  selector: 'md-month-year-picker',
  templateUrl: 'month-year-picker.html',
  styleUrl: 'month-year-picker.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdIconButton, MdButtonGroup, MdButton, MdIcon],
  host: {
    '[attr.open]': 'open() ? "" : null',
  },
})
export class MdMonthYearPicker extends MdBaseControl implements FormValueControl<number> {
  readonly value = model.required<number>();
  readonly min = input<number | undefined>();
  readonly max = input<number | undefined>();
  readonly open = signal(false);
  readonly opened = outputFromObservable(toObservable(this.open).pipe(filter((x) => !!x)));
}
