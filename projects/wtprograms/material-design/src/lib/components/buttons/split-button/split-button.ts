import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  contentChild,
  effect,
  ElementRef,
  inject,
  PLATFORM_ID,
  Signal,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { MdDisabled } from '../../../directives/disabled';
import { MdSelected } from '../../../directives/selected';
import { MdMenu } from '../../popovers/menu/menu';
import { MdButtonGroup } from '../button-group/button-group';
import { MdIconButton } from '../icon-button/icon-button';

const VARIANTS = ['elevated', 'filled', 'tonal', 'outlined', 'text'];
const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];
const BUTTON_SIZE_CLASSES = SIZES.map((size) => `btn-${size}`);
const ICON_BUTTON_SIZE_CLASSES = SIZES.map((size) => `ibtn-${size}`);

/**
 * A connected button pair whose trailing icon button opens a menu.
 *
 * Set the variant (`elevated`, `filled`, `tonal`, `outlined`, `text`) and
 * size (`xs`, `sm`, `md`, `lg`, `xl`) as classes on the host; they are
 * forwarded to both buttons and the group.
 */
@Component({
  selector: 'md-split-button',
  templateUrl: 'split-button.html',
  styleUrl: 'split-button.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdButtonGroup, MdMenu],
  hostDirectives: [
    {
      directive: MdDisabled,
      inputs: ['mdDisabled: disabled'],
    },
  ],
})
export class MdSplitButton {
  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly _platformId = inject(PLATFORM_ID);

  private readonly _iconButton = contentChild(MdIconButton, { read: ElementRef });
  private readonly _iconSelected = contentChild(MdIconButton, { read: MdSelected });
  protected readonly iconButtonElement = computed<HTMLElement | undefined>(
    () => this._iconButton()?.nativeElement,
  );

  readonly menu = viewChild(MdMenu);
  readonly isOpen = computed(() => this.menu()?.popover().isOpen() ?? false);

  private readonly _hostClass: Signal<string> = isPlatformBrowser(this._platformId)
    ? toSignal(
        new Observable<string>((subscriber) => {
          const emit = () => subscriber.next(this.hostElement.className);
          const observer = new MutationObserver(emit);
          observer.observe(this.hostElement, { attributes: true, attributeFilter: ['class'] });
          emit();
          return () => observer.disconnect();
        }),
        { initialValue: this.hostElement.className },
      )
    : signal('').asReadonly();

  private readonly _variant = computed(
    () => this._hostClass().split(/\s+/).find((name) => VARIANTS.includes(name)) ?? 'filled',
  );

  private readonly _size = computed(() =>
    this._hostClass().split(/\s+/).find((name) => SIZES.includes(name)),
  );

  protected readonly groupClass = computed(() => {
    const size = this._size();
    return size ? `connected btn-gr-${size}` : 'connected';
  });

  constructor() {
    // Forward the host's variant/size classes to both buttons.
    effect(() => {
      const variant = this._variant();
      const size = this._size();
      const buttons = this.hostElement.querySelectorAll('[mdButton], [mdIconButton]');
      for (const button of Array.from(buttons)) {
        const isIconButton = button.hasAttribute('mdIconButton');
        button.classList.remove(...VARIANTS, ...BUTTON_SIZE_CLASSES, ...ICON_BUTTON_SIZE_CLASSES);
        button.classList.add(variant);
        if (size) {
          button.classList.add(isIconButton ? `ibtn-${size}` : `btn-${size}`);
        }
      }
    });

    // Morph the icon button to its selected (round) state while the menu is open.
    effect(() => {
      this._iconSelected()?.mdSelected.set(this.isOpen() ? true : undefined);
    });
  }

  open() {
    this.menu()?.open();
  }

  close() {
    this.menu()?.close();
  }

  toggle() {
    this.menu()?.toggle();
  }
}
