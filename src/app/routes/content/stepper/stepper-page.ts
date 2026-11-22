import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import { MdButton, MdStepper, MdStepperItem, MdStepperPane } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdButton, MdStepper, MdStepperItem, MdStepperPane],
  templateUrl: 'stepper-page.html',
  host: {
    class: 'contents',
  },
})
export default class StepperPage {
  readonly index = signal(0);
}
