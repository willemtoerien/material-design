import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, RouterOutlet],
  templateUrl: 'popovers-layout.html',
  host: {
    class: 'inline-flex gap-2 h-full',
  },
})
export default class PopoversLayout {}
