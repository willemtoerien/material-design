import { Component } from '@angular/core';
import cdk from '../../../cdk';
import { MdButton, MdIcon, MdListContainer, MdListItem, MdMenu } from '@wtprograms/material-design';

@Component({
  imports: [cdk, MdButton, MdIcon, MdListContainer, MdListItem, MdMenu],
  templateUrl: 'menu-page.html',
  host: {
    class: 'contents',
  },
})
export default class MenuPage {}
