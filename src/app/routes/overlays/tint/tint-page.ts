import { Component } from '@angular/core';
import { MdIcon, MdTint } from '@wtprograms/material-design';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, MdTint],
  templateUrl: 'tint-page.html',
  host: {
    class: 'contents'
  }
})
export default class TintPage {}
