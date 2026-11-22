import { Component } from '@angular/core';
import cdk from '../../../cdk';
import {
  MdButton,
  MdIcon,
  MdNavigation,
  MdNavigationItem,
  MdSheet,
  MdSheetElement,
} from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdButton, MdIcon, MdNavigation, MdNavigationItem, MdSheet, MdSheetElement],
  templateUrl: 'sheet-page.html',
  host: {
    class: 'contents',
  },
})
export default class SheetPage {}
