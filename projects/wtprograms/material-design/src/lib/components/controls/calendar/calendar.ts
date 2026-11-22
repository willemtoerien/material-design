import { Component, computed, inject, input, LOCALE_ID, model, ViewEncapsulation } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { MdIconButton } from '../../buttons/icon-button/icon-button';
import { MdBaseControl } from '../base-control';
import { getSet } from '../../../utilities/get-set';

@Component({
  selector: 'md-calendar',
  templateUrl: 'calendar.html',
  styleUrl: 'calendar.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdIconButton],
  host: {
    '[attr.disabled]': 'disabled() ? "" : null',
  },
})
export class MdCalendar
  extends MdBaseControl
  implements FormValueControl<string | null | [string | null, string | null]>
{
  readonly value = model<string | null | [string | null, string | null]>(null);
  readonly range = input(false);
  readonly minDate = input(new Date(1930, 0, 1).toISOString());
  readonly maxDate = input(new Date(2100, 11, 31).toISOString());
  readonly currentMonth = model(new Date(Date.now()).getMonth());
  readonly currentYear = model(new Date(Date.now()).getFullYear());

  protected readonly locale = inject(LOCALE_ID);

  readonly value1 = getSet(
    () => {
      const value = this.value();
      return Array.isArray(value) ? value[0] : value;
    },
    (newValue: string | null) => {
      if (this.range()) {
        const currentValue = this.value();
        const secondValue = Array.isArray(currentValue) ? currentValue[1] : null;
        this.value.set([newValue, secondValue]);
      } else {
        this.value.set(newValue);
      }
    },
  );

  readonly value1AsDate = getSet(
    () => {
      const val = this.value1();
      return val ? new Date(val) : null;
    },
    (newDate: Date | null) => {
      this.value1.set(newDate ? newDate.toISOString() : null);
    },
  );

  readonly value2 = getSet(
    () => {
      const value = this.value();
      return this.range() ? (Array.isArray(value) ? value[1] : null) : null;
    },
    (newValue: string | null) => {
      if (this.range()) {
        const currentValue = this.value();
        const firstValue = Array.isArray(currentValue) ? currentValue[0] : currentValue;
        this.value.set([firstValue, newValue]);
      }
    },
  );

  readonly value2AsDate = getSet(
    () => {
      const val = this.value2();
      return val ? new Date(val) : null;
    },
    (newDate: Date | null) => {
      this.value2.set(newDate ? newDate.toISOString() : null);
    },
  );

  readonly valueAsDate = getSet(
    (): Date | [Date | null, Date | null] | null => {
      return this.range() ? [this.value1AsDate(), this.value2AsDate()] : this.value1AsDate();
    },
    (newValue: Date | [Date | null, Date | null] | null) => {
      if (this.range()) {
        if (Array.isArray(newValue)) {
          this.value1AsDate.set(newValue[0]);
          this.value2AsDate.set(newValue[1]);
        } else {
          this.value1AsDate.set(null);
          this.value2AsDate.set(null);
        }
      } else {
        this.value1AsDate.set(newValue instanceof Date ? newValue : null);
      }
    },
  );

  get today() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  }

  readonly calendarDays = computed(() => {
    const year = this.currentYear() ?? new Date(Date.now()).getFullYear();
    const month = this.currentMonth() ?? new Date(Date.now()).getMonth();
    return Array.from(this.#createCalendarDays(year, month));
  });

  readonly dayNames = computed(() => {
    const formatter = new Intl.DateTimeFormat(this.locale, {
      weekday: 'narrow',
    });
    return Array.from({ length: 7 }, (_, i) => formatter.format(new Date(1970, 0, i + 4)));
  });

  get minAsDate() {
    return new Date(this.minDate());
  }
  get maxAsDate() {
    return new Date(this.maxDate());
  }

  goToToday() {
    const now = new Date();
    this.currentMonth.set(now.getMonth());
    this.currentYear.set(now.getFullYear());
  }

  areEqual(date1: string | Date | null, date2: string | Date | null) {
    if (!date1 || !date2) return false;
    date1 = typeof date1 === 'string' ? new Date(date1) : date1;
    date2 = typeof date2 === 'string' ? new Date(date2) : date2;
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  isInRange(date: Date) {
    const min = this.minAsDate;
    const max = this.maxAsDate;
    if (min && date < min) return false;
    if (max && date > max) return false;
    return true;
  }

  isStartOrEnd(date: Date, index: number) {
    if (!this.range()) return false;
    const value = this.valueAsDate() as [Date | null, Date | null];
    if (!value?.[index]) return false;
    return this.areEqual(value[index], date);
  }

  isInValueRange(date: Date) {
    if (!this.range()) return false;
    const [start, end] = this.valueAsDate() as [Date | null, Date | null];
    if (start == null || end == null) return false;
    return date >= start && date <= end;
  }

  isYearInRange(year: number) {
    return this.isInRange(new Date(year, 0, 1));
  }

  isDateSelected(date: Date) {
    let selectedDate = this.valueAsDate() as [Date | null, Date | null] | Date | null;
    if (!selectedDate) return false;
    if (this.range()) {
      selectedDate = selectedDate as [Date | null, Date | null];
      return this.areEqual(selectedDate[0], date) || this.areEqual(selectedDate[1], date);
    }
    return this.areEqual(selectedDate as Date, date);
  }

  private _select0 = true;
  select(date: Date) {
    if (!this.range()) {
      this.valueAsDate.set(date);
    } else {
      const selectedDate = this.valueAsDate() as [Date | null, Date | null];
      if (this._select0) {
        if (selectedDate?.[1] && date > selectedDate[1]) {
          this.valueAsDate.set([date, null]);
        } else {
          this.valueAsDate.set([date, selectedDate?.[1]]);
        }
        this._select0 = false;
      } else {
        if (selectedDate?.[0] && date < selectedDate[0]) {
          this.valueAsDate.set([date, null]);
          this._select0 = false;
        } else {
          this.valueAsDate.set([selectedDate[0], date]);
          this._select0 = true;
        }
      }
    }
    this.currentMonth.set(date.getMonth());
    this.currentYear.set(date.getFullYear());
  }

  *#createCalendarDays(year: number, month: number): Iterable<DayType> {
    const date = new Date(year, month);
    const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    const startDate = new Date(date.getFullYear(), date.getMonth(), 1 - firstDayOfMonth);

    for (let i = 0; i < 42; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      const day = currentDate.getDate();
      let position: DayTypePosition = 'current';

      if (currentDate.getMonth() < date.getMonth()) {
        position = 'previous';
      } else if (currentDate.getMonth() > date.getMonth()) {
        position = 'next';
      }

      yield { day, position, date: currentDate };
    }
  }
}

type DayTypePosition = 'previous' | 'current' | 'next';

type DayType = {
  day: number;
  position: DayTypePosition;
  date: Date;
};
