import { Component, Directive, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'md-navigation',
  template: '<ng-content />',
  styleUrl: 'navigation.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'navigation',
  },
})
export class MdNavigation {}

@Directive({
  selector: 'md-navigation-slot',
})
export class MdNavigationElement {}
