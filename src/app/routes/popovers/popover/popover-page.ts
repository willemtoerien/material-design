import { Component } from '@angular/core';
import cdk from '../../../cdk';
import { MdButton, MdPopover } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdButton, MdPopover],
  templateUrl: 'popover-page.html',
  host: {
    class: 'contents',
  },
})
export default class PopoverPage {}
