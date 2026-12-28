import { useReducedMotion, type MotionProps } from "framer-motion";

// The dashboard's motion values ("soft" style, DESIGN.md, Motion). Durations in seconds.
/** Easing for things that enter (soft, decelerating). */
export const EASE_SOFT = [0.22, 1, 0.36, 1] as const;
const EASE_EXIT = [0.4, 0, 1, 1] as const;
const EASE_RESIZE = [0.4, 0, 0.2, 1] as const;

export const DURATION = { enter: 0.28, close: 0.18, fade: 0.14 } as const;
/** How far a page block travels, in px. */
export const DISTANCE = 18;
export const STAGGER = { step: 0.04, max: 5 } as const;

/** Active mark that moves between items: the mobile bottom bar and the Stores / Suppliers switch. */
export const SLIDE_TRANSITION = { duration: DURATION.enter, ease: EASE_SOFT };

const ENTER = { duration: DURATION.enter, ease: EASE_SOFT };
const CLOSE = { duration: DURATION.close, ease: EASE_EXIT };
const QUICK_IN = { duration: DURATION.fade, ease: EASE_SOFT };
const QUICK_OUT = { duration: DURATION.fade, ease: EASE_EXIT };

type Preset = Pick<MotionProps, "initial" | "animate" | "exit">;
type PresetName = "backdrop" | "sheet" | "dialog" | "menu" | "notice" | "row" | "fade";

const FADE: Preset = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: QUICK_IN },
  exit: { opacity: 0, transition: QUICK_OUT },
};

const PRESETS: Record<PresetName, Preset> = {
  /** Dark layer behind a popup. */
  backdrop: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: ENTER },
    exit: { opacity: 0, transition: CLOSE },
  },
  /** Popup from the bottom edge. */
  sheet: {
    initial: { y: "100%" },
    animate: { y: 0, transition: ENTER },
    exit: { y: "100%", transition: CLOSE },
  },
  /** Centered dialog. */
  dialog: {
    initial: { opacity: 0, y: DISTANCE },
    animate: { opacity: 1, y: 0, transition: ENTER },
    exit: { opacity: 0, transition: CLOSE },
  },
  /** Small menu under its button. */
  menu: {
    initial: { opacity: 0, y: -8 },
    animate: { opacity: 1, y: 0, transition: QUICK_IN },
    exit: { opacity: 0, transition: QUICK_OUT },
  },
  /** Message with Undo. */
  notice: {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0, transition: ENTER },
    exit: { opacity: 0, transition: QUICK_OUT },
  },
  /** Row or panel that opens and closes its own height, so what is below moves with it. */
  row: {
    initial: { opacity: 0, height: 0, overflow: "hidden" },
    animate: {
      opacity: 1,
      height: "auto",
      transition: { duration: DURATION.enter, ease: EASE_RESIZE },
      transitionEnd: { overflow: "visible" },
    },
    exit: {
      opacity: 0,
      height: 0,
      overflow: "hidden",
      transition: {
        opacity: QUICK_OUT,
        height: { duration: DURATION.enter, ease: EASE_RESIZE, delay: DURATION.fade },
        overflow: { duration: 0 },
      },
    },
  },
  /** Something that changes in place, e.g. a status. */
  fade: FADE,
};

const REDUCED_PRESETS = Object.fromEntries(
  Object.keys(PRESETS).map((name) => [name, FADE]),
) as Record<PresetName, Preset>;

/** Enter / exit props for `motion` elements: `<motion.div {...presets.menu}>`. With reduced motion all of them only fade. */
export function useMotionPresets(): Record<PresetName, Preset> {
  return useReducedMotion() ? REDUCED_PRESETS : PRESETS;
}

/** Props for every Recharts <Line> and <Bar>: a short drawing, or none with reduced motion. */
export function useChartDraw() {
  return {
    isAnimationActive: !useReducedMotion(),
    animationDuration: 500,
    animationEasing: "ease-out",
  } as const;
}
