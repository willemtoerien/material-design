import { Component, ViewEncapsulation } from "@angular/core";

@Component({
  selector: 'md-list',
  template: '<ng-content />',
  styleUrl: 'list.css',
  encapsulation: ViewEncapsulation.None,
})
export class MdList {}
