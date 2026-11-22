import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import {
  MdButton,
  MdIcon,
  MdIconButton,
  MdListContainer,
  MdListItem,
  MdSplitButton,
} from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdButton, MdIcon, MdIconButton, MdListContainer, MdListItem, MdSplitButton],
  templateUrl: 'split-button-page.html',
  host: {
    class: 'contents',
  },
})
export default class SplitButtonPage {
  readonly lastAction = signal('none');
}
