/** With a mouse and keyboard the first field gets focus. On touch the dialog itself does, so the phone keyboard stays closed. */
export function initialDialogFocus(panel: HTMLElement): HTMLElement {
  const field = window.matchMedia("(hover: hover)").matches
    ? panel.querySelector<HTMLElement>("input:not([disabled]), textarea:not([disabled])")
    : null;
  return field ?? panel;
}
