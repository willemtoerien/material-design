import { Component } from '@angular/core';
import { MdProgressIndicator } from '@wtprograms/material-design';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, MdProgressIndicator],
  templateUrl: 'progress-indicator-page.html',
  host: {
    class: 'contents'
  }
})
export default class ProgressIndicatorPage {}
