import { Component } from '@angular/core';
import { MdIcon } from '@wtprograms/material-design';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, MdIcon],
  templateUrl: 'icon-page.html',
  host: {
    class: 'contents'
  }
})
export default class IconPage {}
