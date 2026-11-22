import { Component, input, model } from '@angular/core';

@Component({
  selector: 'app-select',
  template: `
    <label [for]="_id"> <ng-content /> </label
    ><select [id]="_id" [value]="value()" (change)="value.set($any($event.target).value)" class="text-end">
      @for (cls of values(); track $index) {
        <option [value]="cls">{{ cls }}</option>
      }
    </select>
  `,
  host: {
    class: 'inline-flex items-center justify-between gap-1',
  },
})
export class AppSelect {
  readonly _id = crypto.randomUUID();
  readonly values = input.required<any[]>();
  readonly value = model<any>();
}
