import { useLayoutEffect, useRef, type RefObject } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { DISTANCE, DURATION, EASE_SOFT, STAGGER } from "./motion.js";
import { useOpenedInPlace } from "./inPlaceNavigation.js";

/**
 * Blocks of the page, top to bottom. A block is an element with `data-enter`
 * (`data-enter="md"`: only from md up), or a part of the page that has none inside.
 * The search stops at the first block, so nothing inside a block moves a second time.
 */
function collectBlocks(el: HTMLElement, isDesktop: boolean): HTMLElement[] {
  const display = getComputedStyle(el).display;
  if (display === "none") return [];
  // Framer Motion already animates this element by itself.
  if (el.style.opacity === "0") return [];
  const mark = el.dataset.enter;
  if (mark === "" || mark === "true" || (mark === "md" && isDesktop)) return [el];
  const isGroup =
    "enterGroup" in el.dataset || display === "contents" || el.querySelector("[data-enter], [data-enter-group]");
  if (isGroup) {
    const inner = Array.from(el.children).flatMap((child) =>
      child instanceof HTMLElement ? collectBlocks(child, isDesktop) : [],
    );
    if (inner.length > 0 || display === "contents") return inner;
  }
  return [el];
}

// The first page of a visit also reports POP, but nobody went back.
let hasEnteredBefore = false;

/**
 * The one entrance of a dashboard page: its blocks slide in one after the other,
 * from the right on a new page and from the left on Back.
 * After an in-place switch only the marked items fade in, all together.
 */
export function usePageEntrance(): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const isPop = useNavigationType() === "POP";
  const inPlace = useOpenedInPlace();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    const blocks = Array.from(root.children)
      .flatMap((child) => (child instanceof HTMLElement ? collectBlocks(child, isDesktop) : []))
      .filter((el) => !inPlace || el.dataset.enter !== undefined);

    const isBack = isPop && hasEnteredBefore;
    const slide = !reduced && !inPlace;
    const from: Keyframe = slide
      ? { opacity: 0, transform: `translateX(${isBack ? -DISTANCE : DISTANCE}px)` }
      : { opacity: 0 };
    const to: Keyframe = slide ? { opacity: 1, transform: "translateX(0)" } : { opacity: 1 };
    const entrances = blocks.map((el) => {
      const animation = el.animate([from, to], {
        duration: (reduced ? DURATION.fade : DURATION.enter) * 1000,
        easing: `cubic-bezier(${EASE_SOFT.join(",")})`,
        fill: "backwards",
      });
      animation.pause();
      return { el, animation };
    });

    // One frame later the scroll position is restored (ScrollToTop), so the steps start at the first block on screen.
    const frame = requestAnimationFrame(() => {
      // The bars alone, while the first page loads, are not a page yet.
      if (blocks.length > 0) hasEnteredBefore = true;
      // Read all positions first: starting an animation in between would force a new layout each time.
      const placed = entrances.map(({ el, animation }) => ({ animation, box: el.getBoundingClientRect() }));
      const isOnScreen = ({ box }: (typeof placed)[number]) => box.bottom > 0 && box.top < window.innerHeight;
      placed.filter((block) => !isOnScreen(block)).forEach(({ animation }) => animation.cancel());
      placed
        .filter(isOnScreen)
        // By place on screen, because CSS `order` moves cards on phones.
        .sort((a, b) => a.box.top - b.box.top || a.box.left - b.box.left)
        .forEach(({ animation }, i) => {
          if (slide) animation.effect?.updateTiming({ delay: Math.min(i, STAGGER.max) * STAGGER.step * 1000 });
          animation.play();
        });
    });

    return () => {
      cancelAnimationFrame(frame);
      entrances.forEach(({ animation }) => animation.cancel());
    };
    // Only a new page enters; a filter kept in the URL changes the location but not the page.
  }, [pathname]);

  return ref;
}
