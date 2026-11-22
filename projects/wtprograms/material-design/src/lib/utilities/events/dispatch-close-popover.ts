export function dispatchClosePopover(element: HTMLElement) {
  const event = new CustomEvent('closepopover', { bubbles: true, composed: true });
  element.dispatchEvent(event);
  return event;
}
