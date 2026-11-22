import { Component } from '@angular/core';
import { RouterOutlet, RouterLinkWithHref, RouterLinkActive } from '@angular/router';
import { AppNav } from '../../../cdk/components/nav';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, RouterOutlet],
  templateUrl: 'buttons-layout.html',
  host: {
    class: 'inline-flex gap-2 h-full',
  },
})
export default class ButtonsLayout {}
