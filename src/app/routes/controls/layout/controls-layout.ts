import { Component } from '@angular/core';
import { RouterOutlet, RouterLinkWithHref, RouterLinkActive } from '@angular/router';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, RouterOutlet],
  templateUrl: 'controls-layout.html',
  host: {
    class: 'inline-flex gap-2 h-full',
  },
})
export default class ControlsLayout {}
