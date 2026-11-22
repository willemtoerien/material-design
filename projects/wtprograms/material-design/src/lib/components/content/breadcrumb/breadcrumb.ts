import { Component, input, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'md-breadcrumb',
  template: `<ng-content />`,
  styleUrl: 'breadcrumb.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'navigation',
    'aria-label': 'Breadcrumb',
    '[attr.divider]': 'divider()',
  },
})
export class MdBreadcrumb {
  readonly divider = input('chevron_right');
}
