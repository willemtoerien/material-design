import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import { MdIcon, MdNavigation, MdNavigationItem } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdIcon, MdNavigation, MdNavigationItem],
  templateUrl: 'navigation-page.html',
  host: {
    class: 'contents',
  },
})
export default class NavigationPage {
  readonly selected = signal('home');
}
