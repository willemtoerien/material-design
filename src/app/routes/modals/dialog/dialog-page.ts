import { Component } from '@angular/core';
import cdk from '../../../cdk';
import {
  MdButton,
  MdDialog,
  MdDialogElement,
  MdIcon,
  MdIconButton,
} from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdButton, MdDialog, MdDialogElement, MdIcon, MdIconButton],
  templateUrl: 'dialog-page.html',
  host: {
    class: 'contents',
  },
})
export default class DialogPage {}
