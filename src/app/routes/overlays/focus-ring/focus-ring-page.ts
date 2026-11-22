import { Component } from '@angular/core';
import { MdFocusRing, MdIcon, MdTint } from '@wtprograms/material-design';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, MdFocusRing],
  templateUrl: 'focus-ring-page.html',
  host: {
    class: 'contents'
  }
})
export default class FocusRingPage {}
