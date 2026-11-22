import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'md-loading-indicator',
  templateUrl: 'loading-indicator.html',
  styleUrl: 'loading-indicator.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'status',
    'aria-label': 'Loading',
  },
})
export class MdLoadingIndicator {}
