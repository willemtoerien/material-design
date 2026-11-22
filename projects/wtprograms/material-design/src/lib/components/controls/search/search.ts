import {
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  PLATFORM_ID,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { outputFromObservable, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, map, share, switchMap } from 'rxjs';
import { MdIconButton } from '../../buttons/icon-button/icon-button';
import { MdTint } from '../../overlays/tint/tint';
import { MdPopover } from '../../popovers/popover/popover';
import { TRANSLATIONS } from '../../../configuration/translations';
import { pxToRem } from '../../../utilities/dom/px-to-rem';
import { rect$ } from '../../../utilities/dom/rect';

/** Debounce applied to the `search` output while the user is typing. */
const SEARCH_DEBOUNCE_MS = 300;

@Directive({
  selector: '[mdSearchLeading], [mdSearchTrailing], md-search-placeholder',
})
export class MdSearchElement {}

/**
 * An M3 search bar with a suggestion view.
 *
 * The suggestion view (the default projected content) opens in a popover
 * docked below the bar, or over the whole screen when `fullscreen` is on.
 * The full-screen view can be toggled by the consumer through the
 * `fullscreen` model or by the user through the built-in toggle button
 * (`hasFullscreenButton`).
 */
@Component({
  selector: 'md-search',
  templateUrl: 'search.html',
  styleUrl: 'search.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdIconButton, MdPopover, MdTint],
  host: {
    role: 'search',
    '[attr.has-value]': 'value() ? "" : null',
    '[attr.fullscreen]': '_fullscreenView() ? "" : null',
    '[style.--_placeholder-start.rem]': 'placeholderStart()',
  },
})
export class MdSearch {
  readonly placeholder = input<string>();
  readonly value = model('');
  /** Shows a trailing button that clears the value, while there is one. */
  readonly hasClearButton = input(false);
  /** Shows a trailing button that toggles `fullscreen`. */
  readonly hasFullscreenButton = input(false);
  /** When on, the suggestion view opens over the full screen instead of docked below the bar. */
  readonly fullscreen = model(false);

  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _platformId = inject(PLATFORM_ID);
  protected readonly _translations = inject(TRANSLATIONS);

  readonly popover = viewChild(MdPopover);
  readonly inputElement = viewChild.required<ElementRef<HTMLInputElement>>('inputElement');

  private readonly _searchChanged$ = toObservable(this.value).pipe(
    debounceTime(SEARCH_DEBOUNCE_MS),
    distinctUntilChanged(),
    share(),
  );

  /** Emits the debounced, distinct search text. */
  readonly search = outputFromObservable(this._searchChanged$);
  /** The debounced, distinct search text. */
  readonly searchValue = toSignal(this._searchChanged$, { initialValue: '' });

  private readonly _inputOffsetStart$ = toObservable(this.inputElement).pipe(
    switchMap((inputRef) =>
      rect$(inputRef, this._platformId).pipe(
        map(() => pxToRem(inputRef.nativeElement.offsetLeft, this._platformId)),
      ),
    ),
  );
  readonly placeholderStart = toSignal(this._inputOffsetStart$, { initialValue: 0 });

  protected readonly _expanded = computed(() => {
    const state = this.popover()?.state();
    return state === 'opening' || state === 'opened';
  });

  /** Whether the full-screen view is currently showing. */
  protected readonly _fullscreenView = computed(
    () => this.fullscreen() && (this.popover()?.state() ?? 'closed') !== 'closed',
  );

  clear() {
    this.value.set('');
    this.inputElement().nativeElement.focus();
  }

  protected _onInput(value: string) {
    this.value.set(value);
    // Typing opens the suggestion view.
    this.popover()?.open();
  }

  toggleFullscreen() {
    const fullscreen = !this.fullscreen();
    this.fullscreen.set(fullscreen);
    if (fullscreen) {
      this.popover()?.open();
    }
    this.inputElement().nativeElement.focus();
  }
}
