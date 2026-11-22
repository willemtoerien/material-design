import { Component } from '@angular/core';
import cdk from '../../../cdk';
import { MdCard, MdCardElement } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdCard, MdCardElement],
  templateUrl: 'card-page.html',
  host: {
    class: 'contents',
  },
})
export default class CardPage {}
