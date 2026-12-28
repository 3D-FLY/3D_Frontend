import { useEffect, useRef, type RefObject } from "react";

const ITEMS = '[role="menuitem"], [role="menuitemradio"], [role="option"]';

/** Focus ring of a menu item, drawn inside because menus clip their edges. */
export const MENU_ITEM_FOCUS = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white";

interface MenuOptions {
  open: boolean;
  onClose: () => void;
  /** The button that opens the menu. It gets focus back on close. */
  triggerRef: RefObject<HTMLElement | null>;
  menuRef: RefObject<HTMLElement | null>;
}

/**
 * Keyboard and focus for a dropdown: focus moves to the current (or first) item, arrows, Home and End move
 * between items, Escape and Tab close. Items need role `menuitem`, `menuitemradio` or `option`.
 * Closing on an outside click stays with the menu itself.
 */
export function useMenu({ open, onClose, triggerRef, menuRef }: MenuOptions) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const menu = menuRef.current;
    const items = () =>
      Array.from(menu?.querySelectorAll<HTMLElement>(ITEMS) ?? []).filter((el) => el.getClientRects().length > 0);
    const focus = (el: HTMLElement | null | undefined) => el?.focus({ preventScroll: true });
    focus(menu?.querySelector<HTMLElement>("[aria-checked=true], [aria-selected=true]") ?? items()[0]);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Only the menu closes, not a dialog under it.
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab") {
        // Tab goes on from the button, not from the end of <body> where some menus live.
        focus(trigger);
        onCloseRef.current();
        return;
      }
      const all = items();
      const at = all.indexOf(document.activeElement as HTMLElement);
      const next =
        e.key === "ArrowDown" ? (at + 1) % all.length
        : e.key === "ArrowUp" ? (at <= 0 ? all.length : at) - 1
        : e.key === "Home" ? 0
        : e.key === "End" ? all.length - 1
        : null;
      if (next === null) return;
      e.preventDefault();
      all[next]?.focus();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      // An outside click may have moved focus on purpose; then leave it there.
      const active = document.activeElement;
      if (active === document.body || menu?.contains(active)) focus(trigger);
    };
  }, [open, triggerRef, menuRef]);
}
