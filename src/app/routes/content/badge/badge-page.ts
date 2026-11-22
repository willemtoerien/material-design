import { Component } from '@angular/core';
import cdk from '../../../cdk';
import {
  MdBadge,
  MdButton,
  MdChip,
  MdIcon,
  MdIconButton,
  MdList,
  MdListContainer,
  MdListItem,
  MdListItemElement,
  MdNavigation,
  MdNavigationItem,
} from '@wtprograms/material-design';

@Component({
  imports: [
    cdk,
    MdBadge,
    MdButton,
    MdChip,
    MdIcon,
    MdIconButton,
    MdList,
    MdListContainer,
    MdListItem,
    MdListItemElement,
    MdNavigation,
    MdNavigationItem,
  ],
  templateUrl: 'badge-page.html',
  host: {
    class: 'contents',
  },
})
export default class BadgePage {
  badge(value: string | undefined): string | number | boolean | undefined {
    switch (value) {
      case 'dot':
        return true;
      case 'count':
        return 8;
      case 'large count':
        return 1200;
      case 'text':
        return 'new';
      default:
        return undefined;
    }
  }
}
