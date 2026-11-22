import { Component, ViewEncapsulation } from '@angular/core';
import { Toolbar } from '@angular/aria/toolbar';

@Component({
  hostDirectives: [
    {
      directive: Toolbar,
      inputs: ['orientation', 'wrap', 'disabled'],
    },
  ],
  selector: 'md-button-group',
  template: '<ng-content />',
  styleUrl: 'button-group.css',
  encapsulation: ViewEncapsulation.None,
})
export class MdButtonGroup {}
