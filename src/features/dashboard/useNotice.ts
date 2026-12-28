import { useCallback, useEffect, useState } from "react";

const NOTICE_MS = 4000;

/** Short result message for `ActionBar`, e.g. "Changes saved". It goes away by itself. */
export function useNotice() {
  const [notice, setNotice] = useState<{ text: string } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);
  const showNotice = useCallback((text: string) => setNotice({ text }), []);
  return [notice ?? undefined, showNotice] as const;
}

let nextPageNotice: string | null = null;

/** Message for the page that opens next, e.g. the list after its form was saved. `DashboardLayout` shows it. */
export function showNoticeOnNextPage(text: string): void {
  nextPageNotice = text;
}

const listeners = new Set<(text: string) => void>();

/** Message on whatever page is open now, for an answer that came after its own page was left. */
export function announceNotice(text: string): void {
  listeners.forEach((listener) => listener(text));
}

/** Only for `DashboardLayout`. */
export function onAnnouncedNotice(listener: (text: string) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function takeNextPageNotice(): string | null {
  const text = nextPageNotice;
  nextPageNotice = null;
  return text;
}
