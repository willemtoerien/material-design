import {
  Component,
  computed,
  contentChildren,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
  ViewEncapsulation,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, filter, map, switchMap } from 'rxjs';
import { rect$ } from '../../../utilities/dom/rect';
import { pxToRem } from '../../../utilities/dom/px-to-rem';
import { MdTabItem } from './tab-item';

@Component({
  selector: 'md-tabs',
  templateUrl: 'tabs.html',
  styleUrl: 'tabs.css',
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'tablist',
    '[attr.secondary]': 'secondary() ? "" : null',
  },
})
export class MdTabs {
  /** Secondary tabs: row contents with a full-width, squared indicator. */
  readonly secondary = input(false);

  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _platformId = inject(PLATFORM_ID);

  readonly items = contentChildren(MdTabItem);

  readonly selectedItem = computed(
    () =>
      this.items().find((item) => item.selectedDirective.mdSelected() === true) ?? this.items()[0],
  );

  private readonly _indicatorStartAndWidth$ = combineLatest({
    hostRect: rect$(this.hostElement, this._platformId),
    selectedItem: toObservable(this.selectedItem).pipe(
      filter((item): item is MdTabItem => !!item),
      switchMap((item) => rect$(item.hostElement, this._platformId).pipe(map(() => item))),
    ),
    secondary: toObservable(this.secondary),
  }).pipe(
    filter(() => isPlatformBrowser(this._platformId)),
    map(({ selectedItem, secondary }) => {
      const isRtl = getComputedStyle(this.hostElement).direction === 'rtl';
      const left = isRtl
        ? this.hostElement.clientWidth -
          selectedItem.hostElement.offsetLeft -
          selectedItem.hostElement.offsetWidth
        : selectedItem.hostElement.offsetLeft;
      const itemStart = pxToRem(left, this._platformId);
      const itemWidth = pxToRem(selectedItem.hostElement.offsetWidth, this._platformId);
      const contentsWidth = pxToRem(
        selectedItem.contents().nativeElement.offsetWidth,
        this._platformId,
      );
      const start = secondary ? itemStart : itemStart + (itemWidth - contentsWidth) / 2;
      const width = secondary ? itemWidth : contentsWidth;
      return { start, width };
    }),
  );

  readonly indicatorStartAndWidth = toSignal(this._indicatorStartAndWidth$);
}
