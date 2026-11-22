import { Component } from '@angular/core';
import { MdFab, MdIcon, MdLoadingIndicator, MdProgressIndicator } from '@wtprograms/material-design';
import cdk from '../../../cdk';
import { NgTemplateOutlet } from '@angular/common';

@Component({
  imports: [cdk, MdIcon, MdFab, NgTemplateOutlet, MdLoadingIndicator, MdProgressIndicator],
  templateUrl: 'fab-page.html',
  host: {
    class: 'contents',
  },
})
export default class FabPage {}
