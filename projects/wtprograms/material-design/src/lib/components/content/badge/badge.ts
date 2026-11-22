import { computed, Directive, ElementRef, inject, input } from '@angular/core';

/**
 * Badge attached to a host element (e.g. `md-icon`, `[mdIconButton]`) or used
 * standalone as `md-badge`.
 *
 * - `true` renders a small dot.
 * - A number renders a count, capped at `999+`. Values below 1 hide the badge.
 * - A string renders as-is.
 */
@Directive({
  selector: 'md-badge, [mdBadge]',
  host: {
    '[attr.badge]': 'hostElement.tagName !== "MD-BADGE" ? "" : null',
    '[attr.badge-dot]': 'dot() ? "" : null',
    '[attr.badge-text]': 'displayText()',
    '[attr.badge-single-character]': 'singleCharacter() ? "" : null',
    '[style.--_badge-display]': '!!displayText() || dot() ? "inline-flex" : "none"',
  },
})
export class MdBadge {
  readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly mdBadge = input<string | number | boolean | undefined>();

  readonly dot = computed(() => this.mdBadge() === true);

  readonly displayText = computed(() => {
    const badge = this.mdBadge();
    if (!badge || typeof badge === 'boolean') return '';
    if (typeof badge === 'string') return badge;
    if (badge < 1) return '';
    return badge > 999 ? '999+' : badge.toString();
  });

  readonly singleCharacter = computed(() => this.displayText().length === 1);
}
