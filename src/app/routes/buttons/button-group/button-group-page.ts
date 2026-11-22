import { Component, signal } from '@angular/core';
import {
  MdButton,
  MdButtonGroup,
  MdIconButton,
} from '@wtprograms/material-design';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, MdButtonGroup, MdButton, MdIconButton],
  templateUrl: 'button-group-page.html',
  host: {
    class: 'contents',
  },
})
export default class ButtonGroupPage {
  readonly group1 = signal(0);
  readonly group2 = signal(0);
  readonly group3 = signal(0);
}
