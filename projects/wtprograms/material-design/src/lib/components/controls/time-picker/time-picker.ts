import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  LOCALE_ID,
  model,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { FormValueControl } from '@angular/forms/signals';
import { MdButton } from '../../buttons/button/button';
import { MdIconButton } from '../../buttons/icon-button/icon-button';
import { MdIcon } from '../../content/icon/icon';
import { MdDialog, MdDialogElement } from '../../modals/dialog/dialog';
import { MdField, MdFieldElement, FieldVariant } from '../field/field';
import { MdBaseControl } from '../base-control';
import { TRANSLATIONS } from '../../../configuration/translations';

const DIAL_SIZE = 256;
const OUTER_RADIUS = 104;
const INNER_RADIUS = 68;

export type TimePickerPeriod = 'AM' | 'PM';

type DialItem = {
  label: string;
  x: number;
  y: number;
  selected: boolean;
};

/**
 * M3 time picker: a field that opens a modal dialog with a clock dial and a
 * keyboard input mode. The value is a `HH:mm` (24h) string.
 * https://m3.material.io/components/time-pickers/specs
 */
@Component({
  selector: 'md-time-picker',
  templateUrl: 'time-picker.html',
  styleUrl: 'time-picker.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdButton, MdIconButton, MdIcon, MdDialog, MdDialogElement, MdField, MdFieldElement],
})
export class MdTimePicker extends MdBaseControl implements FormValueControl<string | null> {
  readonly value = model<string | null>(null);
  readonly variant = input<FieldVariant>('filled');
  readonly label = input<string>();
  readonly supportingText = input<string>();
  /** Shows a 12-hour dial with an AM/PM selector instead of a 24-hour dial. */
  readonly hour12 = input(true);

  protected readonly locale = inject(LOCALE_ID);
  protected readonly translations = inject(TRANSLATIONS);

  readonly dialog = viewChild(MdDialog);
  readonly button = viewChild<ElementRef<HTMLButtonElement>>('fieldButton');
  private readonly _dial = viewChild<ElementRef<HTMLDivElement>>('dial');

  /** Pending selection while the dialog is open (committed on OK). */
  readonly tempHour = signal(12);
  readonly tempMinute = signal(0);
  readonly mode = signal<'hour' | 'minute'>('hour');
  readonly inputMode = signal<'dial' | 'keyboard'>('dial');

  readonly period = computed<TimePickerPeriod>(() => (this.tempHour() >= 12 ? 'PM' : 'AM'));

  readonly hourText = computed(() => {
    const hour = this.tempHour();
    if (this.hour12()) {
      return `${hour % 12 || 12}`;
    }
    return `${hour}`.padStart(2, '0');
  });

  readonly minuteText = computed(() => `${this.tempMinute()}`.padStart(2, '0'));

  readonly valueText = computed(() => {
    const value = this.value();
    if (!value) return '';
    const [hour, minute] = value.split(':').map(Number);
    const date = new Date(2000, 0, 1, hour, minute);
    return new Intl.DateTimeFormat(this.locale, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: this.hour12(),
    }).format(date);
  });

  readonly handAngle = computed(() => {
    if (this.mode() === 'hour') {
      return (this.tempHour() % 12) * 30;
    }
    return this.tempMinute() * 6;
  });

  readonly handLength = computed(() => {
    if (this.mode() === 'hour' && !this.hour12()) {
      const hour = this.tempHour();
      const inner = hour === 0 || hour > 12;
      return inner ? INNER_RADIUS : OUTER_RADIUS;
    }
    return OUTER_RADIUS;
  });

  /** True when the minute hand points between the 5-minute labels. */
  readonly betweenLabels = computed(() => this.mode() === 'minute' && this.tempMinute() % 5 !== 0);

  readonly dialItems = computed<DialItem[]>(() => {
    const items: DialItem[] = [];
    const place = (index: number, radius: number, label: string, selected: boolean) => {
      const angle = ((index * 30 - 90) * Math.PI) / 180;
      items.push({
        label,
        x: 50 + ((Math.cos(angle) * radius) / DIAL_SIZE) * 100,
        y: 50 + ((Math.sin(angle) * radius) / DIAL_SIZE) * 100,
        selected,
      });
    };
    if (this.mode() === 'minute') {
      for (let i = 0; i < 12; i++) {
        const minute = i * 5;
        place(i, OUTER_RADIUS, `${minute}`.padStart(2, '0'), this.tempMinute() === minute);
      }
      return items;
    }
    const hour = this.tempHour();
    if (this.hour12()) {
      for (let i = 0; i < 12; i++) {
        const display = i === 0 ? 12 : i;
        place(i, OUTER_RADIUS, `${display}`, hour % 12 === i % 12);
      }
      return items;
    }
    for (let i = 0; i < 12; i++) {
      const display = i === 0 ? 12 : i;
      place(i, OUTER_RADIUS, `${display}`, hour === display);
    }
    for (let i = 0; i < 12; i++) {
      const display = i === 0 ? 0 : i + 12;
      place(i, INNER_RADIUS, `${display}`.padStart(2, '0'), hour === display);
    }
    return items;
  });

  private readonly _focused = toSignal(toObservable(this.button).pipe(this.mapfocused()), {
    initialValue: false,
  });

  readonly populated = computed(() => {
    if (this.value()) return true;
    if (this.dialog()?.isOpen()) return true;
    return this._focused();
  });

  open() {
    const value = this.value();
    if (value) {
      const [hour, minute] = value.split(':').map(Number);
      this.tempHour.set(isNaN(hour) ? 12 : hour);
      this.tempMinute.set(isNaN(minute) ? 0 : minute);
    } else {
      const now = new Date();
      this.tempHour.set(now.getHours());
      this.tempMinute.set(now.getMinutes());
    }
    this.mode.set('hour');
    this.dialog()?.open();
  }

  okay() {
    const hour = `${this.tempHour()}`.padStart(2, '0');
    const minute = `${this.tempMinute()}`.padStart(2, '0');
    this.value.set(`${hour}:${minute}`);
    this.dialog()?.close();
  }

  cancel() {
    this.dialog()?.close();
  }

  toggleInputMode() {
    this.inputMode.update((mode) => (mode === 'dial' ? 'keyboard' : 'dial'));
  }

  setPeriod(period: TimePickerPeriod) {
    const hour = this.tempHour();
    if (period === 'AM' && hour >= 12) {
      this.tempHour.set(hour - 12);
    } else if (period === 'PM' && hour < 12) {
      this.tempHour.set(hour + 12);
    }
  }

  hourInput(event: Event) {
    const input = event.target as HTMLInputElement;
    let hour = parseInt(input.value, 10);
    const max = this.hour12() ? 12 : 23;
    if (isNaN(hour)) return;
    hour = Math.max(this.hour12() ? 1 : 0, Math.min(hour, max));
    input.value = `${hour}`;
    if (this.hour12()) {
      const pm = this.period() === 'PM';
      this.tempHour.set((hour % 12) + (pm ? 12 : 0));
    } else {
      this.tempHour.set(hour);
    }
  }

  minuteInput(event: Event) {
    const input = event.target as HTMLInputElement;
    let minute = parseInt(input.value, 10);
    if (isNaN(minute)) return;
    minute = Math.max(0, Math.min(minute, 59));
    input.value = `${minute}`.padStart(2, '0');
    this.tempMinute.set(minute);
  }

  protected _dialDown(event: PointerEvent) {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this._selectFromPointer(event);
  }

  protected _dialMove(event: PointerEvent) {
    if (event.buttons !== 1) return;
    this._selectFromPointer(event);
  }

  protected _dialUp(event: PointerEvent) {
    this._selectFromPointer(event);
    if (this.mode() === 'hour') {
      this.mode.set('minute');
    }
  }

  private _selectFromPointer(event: PointerEvent) {
    const dial = this._dial()?.nativeElement;
    if (!dial) return;
    const rect = dial.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const angle = (Math.atan2(y, x) * 180) / Math.PI + 90;
    const normalized = (angle + 360) % 360;
    if (this.mode() === 'minute') {
      this.tempMinute.set(Math.round(normalized / 6) % 60);
      return;
    }
    const index = Math.round(normalized / 30) % 12;
    if (this.hour12()) {
      const pm = this.period() === 'PM';
      this.tempHour.set((index % 12) + (pm ? 12 : 0));
      return;
    }
    const distance = Math.hypot(x, y);
    const scale = rect.width / DIAL_SIZE;
    const inner = distance < ((OUTER_RADIUS + INNER_RADIUS) / 2) * scale;
    if (inner) {
      this.tempHour.set(index === 0 ? 0 : index + 12);
    } else {
      this.tempHour.set(index === 0 ? 12 : index);
    }
  }
}
