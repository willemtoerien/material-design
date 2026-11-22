import { Component, model } from '@angular/core';

@Component({
  selector: 'app-toggle',
  template: ` <label [for]="_id">
      <ng-content /> </label
    ><input type="checkbox" [id]="_id" [checked]="value()" (change)="value.set(!value())" />`,
  host: {
    class: 'inline-flex items-center justify-between gap-1'
  }
})
export class AppToggle {
  readonly _id = crypto.randomUUID();
  readonly value = model(false);
}
