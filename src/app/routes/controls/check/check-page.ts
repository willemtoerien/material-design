import { Component } from '@angular/core';
import { MdCheck, MdCheckElement, MdIcon } from '@wtprograms/material-design';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, MdCheck, MdCheckElement, MdIcon],
  templateUrl: 'check-page.html',
  host: {
    class: 'contents',
  },
})
export default class CheckPage {}
