import {
  Component,
  computed,
  contentChild,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { MdPopover, PopoverPositionArea, PopoverTrigger } from '../popover/popover';
import { MdButton } from '../../buttons/button/button';
import { dispatchClosePopover } from '../../../utilities/events/dispatch-close-popover';

@Component({
  selector: 'md-tooltip',
  templateUrl: 'tooltip.html',
  styleUrl: 'tooltip.css',
  encapsulation: ViewEncapsulation.None,
  imports: [MdPopover],
  host: {
    role: 'tooltip',
  },
})
export class MdTooltip {
  /** Trigger element that shows the tooltip. Defaults to the parent element. */
  readonly for = input<HTMLElement | undefined>();
  readonly trigger = input<PopoverTrigger>('hover');
  readonly area = input<PopoverPositionArea>('block-end');
  readonly closeOnMouseLeave = input(true);

  private readonly _hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly popover = viewChild.required(MdPopover);
  private readonly _button = contentChild(MdButton);

  protected readonly _triggerElement = computed(
    () => this.for() ?? this._hostElement.parentElement ?? undefined,
  );

  constructor() {
    // An action button inside the tooltip closes it when activated.
    effect((onCleanup) => {
      const button = this._button()?.hostElement;
      if (!button) {
        return;
      }
      const handler = () => dispatchClosePopover(button);
      button.addEventListener('click', handler);
      onCleanup(() => button.removeEventListener('click', handler));
    });
  }

  open() {
    this.popover().open();
  }

  close() {
    this.popover().close();
  }

  toggle() {
    this.popover().toggle();
  }
}

@Directive({
  selector: 'md-tooltip-headline',
})
export class MdTooltipElement {}
