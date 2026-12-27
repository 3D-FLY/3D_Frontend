import { useLocation, useNavigate } from "react-router-dom";

/** Opens a detail page from a list. The Back button of `DetailHeader` then returns to the same filter and scroll position. */
export function useOpenFromList(): (path: string) => void {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (path) => navigate(path, { state: { fromList: pathname } });
}

/** Back to a list: a real step back when the page was opened from it, otherwise the plain list. */
export function useBackToList(listPath: string): () => void {
  const navigate = useNavigate();
  const fromList: unknown = useLocation().state?.fromList;
  return () => (fromList === listPath ? navigate(-1) : navigate(listPath));
}
