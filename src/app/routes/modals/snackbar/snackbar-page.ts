import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import { MdButton, MdIconButton, MdSnackbar } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdButton, MdIconButton, MdSnackbar],
  templateUrl: 'snackbar-page.html',
  host: {
    class: 'contents',
  },
})
export default class SnackbarPage {
  readonly closedCount = signal(0);
}
