import { Component } from '@angular/core';
import { MdChip, MdLoadingIndicator, MdProgressIndicator, MdIcon, MdAvatar } from '@wtprograms/material-design';
import cdk from '../../../cdk';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  imports: [cdk, MdChip, MdLoadingIndicator, MdProgressIndicator, MdIcon, NgTemplateOutlet, MdAvatar],
  templateUrl: 'chip-page.html',
  host: {
    class: 'contents',
  },
})
export default class ChipPage {}
