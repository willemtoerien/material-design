import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import { MdBadge, MdIcon, MdTabItem, MdTabs } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdBadge, MdIcon, MdTabItem, MdTabs],
  templateUrl: 'tabs-page.html',
  host: {
    class: 'contents',
  },
})
export default class TabsPage {
  readonly tabs = [
    { icon: 'flight', label: 'Flights', badge: 2 },
    { icon: 'luggage', label: 'Trips', badge: true },
    { icon: 'explore', label: 'Explore', badge: 0 },
  ];
  readonly index = signal(0);
}
