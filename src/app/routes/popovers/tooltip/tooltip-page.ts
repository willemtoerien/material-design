import { Component } from '@angular/core';
import cdk from '../../../cdk';
import { MdButton, MdTooltip, MdTooltipElement } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdButton, MdTooltip, MdTooltipElement],
  templateUrl: 'tooltip-page.html',
  host: {
    class: 'contents',
  },
})
export default class TooltipPage {}
