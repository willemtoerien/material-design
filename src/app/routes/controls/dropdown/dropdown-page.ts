import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import { MdDropdown, MdListItem, MdValue } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdDropdown, MdListItem, MdValue],
  templateUrl: 'dropdown-page.html',
  host: {
    class: 'contents',
  },
})
export default class DropdownPage {
  readonly value = signal<string | undefined>(undefined);
}
