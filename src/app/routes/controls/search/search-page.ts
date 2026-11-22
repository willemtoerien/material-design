import { Component, computed, signal } from '@angular/core';
import cdk from '../../../cdk';
import {
  MdIcon,
  MdList,
  MdListContainer,
  MdListItem,
  MdSearch,
  MdSearchElement,
} from '@wtprograms/material-design';

const FRUITS = [
  'Apple',
  'Apricot',
  'Banana',
  'Blueberry',
  'Cherry',
  'Dragonfruit',
  'Grape',
  'Mango',
  'Orange',
  'Peach',
  'Pear',
  'Pineapple',
  'Strawberry',
  'Watermelon',
];

@Component({
  imports: [cdk, MdIcon, MdList, MdListContainer, MdListItem, MdSearch, MdSearchElement],
  templateUrl: 'search-page.html',
  host: {
    class: 'contents',
  },
})
export default class SearchPage {
  readonly value = signal('');
  readonly searched = signal('');
  readonly fullscreen = signal(false);

  readonly fruits = computed(() => {
    const value = this.value().trim().toLowerCase();
    return value ? FRUITS.filter((fruit) => fruit.toLowerCase().includes(value)) : FRUITS;
  });

  pick(fruit: string, search: MdSearch) {
    this.value.set(fruit);
    search.popover()?.close();
  }
}
