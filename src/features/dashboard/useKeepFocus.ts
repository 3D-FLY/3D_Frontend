import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * A button that is disabled while its action runs loses focus. This gives it back when the button works again,
 * unless focus has moved elsewhere. Pass `menuRef` when the action was chosen in the button's own menu.
 */
export function useKeepFocus(
  ref: RefObject<HTMLElement | null>,
  disabled: boolean,
  menuRef?: RefObject<HTMLElement | null>,
) {
  const hadFocus = useRef(false);
  useLayoutEffect(() => {
    const active = document.activeElement;
    if (disabled) {
      hadFocus.current = active === ref.current || Boolean(menuRef?.current?.contains(active));
      return;
    }
    if (hadFocus.current && (active === document.body || active === null)) ref.current?.focus({ preventScroll: true });
    hadFocus.current = false;
  }, [disabled, ref, menuRef]);
}
