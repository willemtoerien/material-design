import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  LOCALE_ID,
  model,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { FormValueControl } from '@angular/forms/signals';
import { MdButton } from '../../buttons/button/button';
import { MdIconButton } from '../../buttons/icon-button/icon-button';
import { MdIcon } from '../../content/icon/icon';
import { MdPopover } from '../../popovers/popover/popover';
import { MdDialog, MdDialogElement } from '../../modals/dialog/dialog';
import { MdField, MdFieldElement, FieldVariant } from '../field/field';
import { MdCalendar } from '../calendar/calendar';
import { MdMonthYearPicker } from '../month-year-picker/month-year-picker';
import { MdBaseControl } from '../base-control';
import { TRANSLATIONS } from '../../../configuration/translations';

export type DatePickerLayout = 'calendar' | 'dropdown' | 'dialog';

@Component({
  selector: 'md-date-picker',
  templateUrl: 'date-picker.html',
  styleUrl: 'date-picker.css',
  encapsulation: ViewEncapsulation.None,
  imports: [
    MdCalendar,
    MdIconButton,
    MdMonthYearPicker,
    MdButton,
    MdPopover,
    MdDialog,
    MdDialogElement,
    MdFieldElement,
    NgTemplateOutlet,
    MdField,
    MdIcon,
  ],
})
export class MdDatePicker
  extends MdBaseControl
  implements FormValueControl<string | null | [string | null, string | null]>
{
  readonly layout = input<DatePickerLayout>('dropdown');
  readonly value = model<string | null | [string | null, string | null]>(null);
  readonly range = input(false);
  readonly selectedValue = linkedSignal(() => this.value());
  readonly monthYearPickers = viewChildren(MdMonthYearPicker);
  readonly calendar = viewChild(MdCalendar);
  readonly popover = viewChild(MdPopover);
  readonly dialog = viewChild(MdDialog);
  readonly variant = input<FieldVariant>('filled');
  readonly label = input<string>();
  readonly supportingText = input<string>();

  protected readonly locale = inject(LOCALE_ID);
  protected readonly translations = inject(TRANSLATIONS);

  readonly months = computed<PickerItem[]>(() => {
    const shortFormatter = new Intl.DateTimeFormat(this.locale, { month: 'short' });
    const longFormatter = new Intl.DateTimeFormat(this.locale, { month: 'long' });
    return Array.from({ length: 12 }, (_, value) => ({
      text: shortFormatter.format(new Date(0, value)),
      fullText: longFormatter.format(new Date(0, value)),
      value,
    }));
  });

  readonly years = computed<number[]>(() => {
    const startYear = 1940;
    const endYear = 2040;
    return Array.from({ length: endYear - startYear + 1 }, (_, value) => startYear + value);
  });

  readonly valueText = computed(() => {
    let value = this.calendar()?.valueAsDate();
    if (!value) return '';
    const range = this.range();
    const options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    };
    if (range) {
      value = value as [Date | null, Date | null] | null;
      if (!value || !value[0] || !value[1]) {
        return '';
      }
      return `${value[0] ? value[0].toLocaleDateString(this.locale, options) : ''} - ${
        value[1] ? value[1].toLocaleDateString(this.locale, options) : ''
      }`;
    }

    value = value as Date | null;
    if (!value) {
      return '';
    }
    try {
      return value.toLocaleDateString(this.locale, options);
    } catch {
      return '';
    }
  });

  readonly button = viewChild<ElementRef<HTMLElement>>('fieldButton');

  private readonly _focused = toSignal(toObservable(this.button).pipe(this.mapfocused()), {
    initialValue: false,
  });

  readonly populated = computed(() => {
    if (this.value() || this.selectedValue()) return true;
    if (this.popover()?.isOpen()) return true;
    if (this.dialog()?.isOpen()) return true;
    return this._focused();
  });

  monthYearPickerOpened(host: HTMLElement, other: MdMonthYearPicker) {
    other.open.set(false);
    // Defer until the dropdown has its [open] layout, then scroll the
    // dropdown itself (scrollIntoView mis-measures mid scaleY transition).
    setTimeout(() => {
      const selected = host.querySelector<HTMLElement>('[selected="true"]');
      if (selected) {
        host.scrollTop = selected.offsetTop - host.clientHeight / 2 + selected.offsetHeight / 2;
      }
    });
  }

  reset() {
    this.selectedValue.set(null);
  }

  okay() {
    this.value.set(this.selectedValue());
    this.popover()?.close();
    this.dialog()?.close();
  }

  cancel() {
    this.selectedValue.set(this.value());
    this.popover()?.close();
    this.dialog()?.close();
  }
}

type PickerItem = {
  text: string;
  fullText: string;
  value: number;
};
