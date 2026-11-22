import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import { MdFieldElement, MdIcon, MdTextField } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdFieldElement, MdIcon, MdTextField],
  templateUrl: 'text-field-page.html',
  host: {
    class: 'contents',
  },
})
export default class TextFieldPage {
  readonly value = signal<string | undefined>(undefined);
  readonly amount = signal<string | undefined>(undefined);
}
