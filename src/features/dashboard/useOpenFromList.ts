import { useLocation, useNavigate } from "react-router-dom";

/** Opens a detail page from a list. The Back button of `DetailHeader` then returns to the list with its filter. */
export function useOpenFromList(): (path: string) => void {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  return (path) => navigate(path, { state: { from: `${pathname}${search}` } });
}

/** The list address the page was opened from, or the plain list. */
export function useListAddress(listPath: string): string {
  const from: unknown = useLocation().state?.from;
  return typeof from === "string" && from.split("?")[0] === listPath ? from : listPath;
}
