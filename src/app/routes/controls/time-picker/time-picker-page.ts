import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import { MdTimePicker } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdTimePicker],
  templateUrl: 'time-picker-page.html',
  host: {
    class: 'contents',
  },
})
export default class TimePickerPage {
  readonly value = signal<string | null>(null);
}
