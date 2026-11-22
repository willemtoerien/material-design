import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'md-list-container',
  template: '<ng-content />',
  styleUrl: 'list-container.css',
  encapsulation: ViewEncapsulation.None,
})
export class MdListContainer {}
