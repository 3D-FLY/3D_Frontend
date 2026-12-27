import { useEffect, type RefObject } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { useOpenedInPlace } from "./inPlaceNavigation.js";

const isVisible = (el: HTMLElement) => el.getClientRects().length > 0;

// Every page rebuilds its own layout, so the last page is kept here.
let focusedPath: string | null = null;

/** After a page change, moves focus to the page title, so a screen reader reads it and Tab starts from the top of the page. */
export function usePageFocus(contentRef: RefObject<HTMLElement | null>) {
  const { pathname } = useLocation();
  const isPop = useNavigationType() === "POP";
  const inPlace = useOpenedInPlace();

  useEffect(() => {
    const root = contentRef.current;
    if (!root || focusedPath === pathname) return;
    const title = Array.from(root.querySelectorAll<HTMLElement>("h1")).find(isVisible);
    // The bars alone, while a page loads, have no title yet.
    if (!title) return;
    const isFirstPage = focusedPath === null && isPop;
    focusedPath = pathname;
    if (isFirstPage) return;
    // The Stores / Suppliers switch keeps focus, because the page around it stays.
    const current = inPlace
      ? Array.from(root.querySelectorAll<HTMLElement>('nav [aria-current="page"]')).find(isVisible)
      : undefined;
    if (!current) title.tabIndex = -1;
    (current ?? title).focus({ preventScroll: true });
    // Only a new page moves focus, not a filter kept in the URL.
  }, [pathname]);
}

const SCROLL_PADDING = ["scroll-pt-[72px]", "scroll-pb-[148px]", "md:scroll-pt-[88px]", "md:scroll-pb-6"];

/** Keeps an item reached with the keyboard clear of the fixed bars. */
export function useBarScrollPadding() {
  useEffect(() => {
    const { classList } = document.documentElement;
    classList.add(...SCROLL_PADDING);
    return () => classList.remove(...SCROLL_PADDING);
  }, []);
}
