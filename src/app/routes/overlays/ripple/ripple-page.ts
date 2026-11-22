import { Component } from '@angular/core';
import { MdFocusRing, MdIcon, MdRipple, MdTint } from '@wtprograms/material-design';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, MdRipple],
  templateUrl: 'ripple-page.html',
  host: {
    class: 'contents'
  }
})
export default class FocusRingPage {}
