import { Component } from '@angular/core';

@Component({
  selector: 'app-properties-content',
  template: `
    <div class="inline-flex flex-col gap-1 p-2 border border-outline-variant self-start">
      <ng-content select="app-select, app-toggle" />
    </div>
    <div class="inline-flex flex-col gap-2">
      <ng-content />
    </div>
  `,
  host: {
    class: 'inline-flex gap-2 m-4',
  },
})
export class AppPropertiesContent {}
