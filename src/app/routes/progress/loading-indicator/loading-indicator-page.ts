import { Component } from '@angular/core';
import { MdLoadingIndicator } from '@wtprograms/material-design';
import cdk from '../../../cdk';

@Component({
  imports: [cdk, MdLoadingIndicator],
  templateUrl: 'loading-indicator-page.html',
  host: {
    class: 'contents'
  }
})
export default class LoadingIndicatorPage {}
