import { Component, signal } from '@angular/core';
import cdk from '../../../cdk';
import {
  MdIcon,
  MdListItem,
  MdListItemElement,
  MdAvatar,
  MdCheck,
  MdIconButton,
  MdList,
  MdButton,
  MdListContainer,
  MdListDismissible,
  MdListExpandable,
} from '@wtprograms/material-design';

@Component({
  imports: [
    cdk,
    MdListItem,
    MdListItemElement,
    MdIcon,
    MdAvatar,
    MdCheck,
    MdIconButton,
    MdList,
    MdButton,
    MdListContainer,
    MdListDismissible,
    MdListExpandable,
  ],
  templateUrl: 'list-page.html',
  host: {
    class: 'contents',
  },
})
export default class ListPage {
  readonly dismissibleItems = signal([1, 2, 3]);

  removeDismissible(item: number) {
    this.dismissibleItems.update((items) => items.filter((i) => i !== item));
  }

  resetDismissible() {
    this.dismissibleItems.set([1, 2, 3]);
  }
}
