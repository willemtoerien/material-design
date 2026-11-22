import { Component, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import cdk from '../../../cdk';
import { MdSlider } from '@wtprograms/material-design';

@Component({
  imports: [cdk, JsonPipe, MdSlider],
  templateUrl: 'slider-page.html',
  host: {
    class: 'contents',
  },
})
export default class SliderPage {
  readonly value = signal<number | [number, number]>(30);

  onRangeChange(range: string | boolean | undefined) {
    this.value.set(range ? [20, 60] : 30);
  }
}
