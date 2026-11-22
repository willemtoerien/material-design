import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import { MdDatePicker } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdDatePicker],
  templateUrl: 'date-picker-page.html',
  host: {
    class: 'contents',
  },
})
export default class DatePickerPage {
  readonly value = signal<string | null | [string | null, string | null]>(null);

  onRangeChange() {
    this.value.set(null);
  }
}
