import { Directive, ElementRef, inject, input } from '@angular/core';

/** Restricts an input to numeric text with optional min/max/step handling. */
@Directive({
  selector: '[mdNumeric]',
  host: {
    '(keydown)': 'onKeyDown($event)',
    '(paste)': 'onPaste($event)',
  },
})
export class MdNumeric {
  readonly hostElement = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  readonly min = input<number>();
  readonly max = input<number>();
  readonly step = input(1);
  readonly allowEmpty = input(true);

  onKeyDown(event: KeyboardEvent) {
    if (event.shiftKey || event.altKey) {
      return;
    }

    const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'];
    if (allowedKeys.includes(event.key)) {
      return;
    }

    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const currentValue = parseFloat(this.hostElement.value) || 0;
      const step = this.step();
      let newValue = currentValue;
      if (event.key === 'ArrowUp') {
        newValue += step;
      } else {
        newValue -= step;
      }
      const min = this.min();
      const max = this.max();
      if (min !== undefined && newValue < min) {
        newValue = min;
      }
      if (max !== undefined && newValue > max) {
        newValue = max;
      }
      this.hostElement.value = newValue.toString();
      this.hostElement.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }

    const numberRegex = /^[0-9.]$/;
    if (
      !numberRegex.test(event.key) ||
      (event.key === '.' && this.hostElement.value.includes('.'))
    ) {
      event.preventDefault();
      return;
    }

    const input = this.hostElement;
    const selectionStart = input.selectionStart ?? 0;
    const selectionEnd = input.selectionEnd ?? 0;
    const newValue =
      input.value.substring(0, selectionStart) + event.key + input.value.substring(selectionEnd);
    const numericValue = parseFloat(newValue);

    if (!this.allowEmpty() && isNaN(numericValue)) {
      event.preventDefault();
      return;
    }

    if (!isNaN(numericValue)) {
      const min = this.min();
      const max = this.max();
      if (min !== undefined && numericValue < min) {
        event.preventDefault();
        return;
      }
      if (max !== undefined && numericValue > max) {
        event.preventDefault();
        return;
      }
    }
  }

  onPaste(event: ClipboardEvent) {
    const pasteData = event.clipboardData?.getData('text') || '';
    const numberRegex = /^[0-9]+$/;
    if (!numberRegex.test(pasteData)) {
      event.preventDefault();
    }
  }
}
