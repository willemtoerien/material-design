import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import { MdIntersectionScroller, MdTabItem, MdTabs } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdIntersectionScroller, MdTabItem, MdTabs],
  templateUrl: 'intersection-scroller-page.html',
  host: {
    class: 'contents',
  },
})
export default class IntersectionScrollerPage {
  readonly pages = [
    {
      label: 'Overview',
      text: 'The first page of the scroller. Use the tabs or the buttons to page through.',
    },
    {
      label: 'Details',
      text: 'The second page. Only the visible page is interactive; the others are inert.',
    },
    {
      label: 'Reviews',
      text: 'The third page. The scroller reports which child is currently intersecting.',
    },
  ];
  readonly index = signal(0);
}
