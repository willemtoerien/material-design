import { Component } from '@angular/core';
import { MdBreadcrumb, MdIcon } from '@wtprograms/material-design';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, MdBreadcrumb],
  templateUrl: 'breadcrumb-page.html',
  host: {
    class: 'contents',
  },
})
export default class BreadcrumbPage {}
