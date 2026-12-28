import { useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Link `state` for a switch between two routes that should read as one page. Use it with `replace`. */
export const IN_PLACE_STATE = { inPlace: true } as const;

/**
 * True when the page was opened by such a switch: the page itself stays still and only its list fades in.
 * Fixed at mount, so later navigations don't change a running entrance.
 */
export function useOpenedInPlace(): boolean {
  const type = useNavigationType();
  const state = useLocation().state as { inPlace?: boolean } | null;
  const [inPlace] = useState(type === "REPLACE" && state?.inPlace === true);
  return inPlace;
}
