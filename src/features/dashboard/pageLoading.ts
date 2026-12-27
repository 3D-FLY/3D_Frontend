import { lazy, useEffect, useState, type ComponentType } from "react";
import { DEMO_LOADING_MS, isDemoLoading } from "../../data/demoMode.js";

/** A quick page shows no loader, so moving between pages does not flicker. */
const SHOW_AFTER_MS = 300;
/** The next page replaces the loader; this only cleans up when the user stayed. */
const HIDE_AFTER_MS = 200;

let pendingCount = 0;
const listeners = new Set<() => void>();

function changePending(by: number): void {
  pendingCount += by;
  listeners.forEach((listener) => listener());
}

/** `React.lazy` for dashboard pages: `DashboardLayout` knows about it and shows the loader. */
export function lazyPage<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(async () => {
    changePending(1);
    try {
      if (isDemoLoading) await new Promise((resolve) => setTimeout(resolve, DEMO_LOADING_MS));
      return await load();
    } finally {
      changePending(-1);
    }
  });
}

/** True while the next page takes long to load. */
export function usePageLoading(): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Always through a timer: a page starts loading in the middle of a render.
    const update = () => {
      clearTimeout(timer);
      const isPending = pendingCount > 0;
      timer = setTimeout(() => setVisible(isPending), isPending ? SHOW_AFTER_MS : HIDE_AFTER_MS);
    };
    if (pendingCount > 0) update();
    listeners.add(update);
    return () => {
      clearTimeout(timer);
      listeners.delete(update);
    };
  }, []);
  return visible;
}

/** The cards of a home page while their data loads. Real loading comes with the server. */
export function useHomeLoading(): boolean {
  const [loading, setLoading] = useState(isDemoLoading);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), DEMO_LOADING_MS);
    return () => clearTimeout(timer);
  }, [loading]);
  return loading;
}

/** For a number that is still loading: it keeps its place, and no 0 is shown. */
export const LOADING_VALUE_CLASS = "rounded-md bg-white/10 text-transparent! text-shadow-none! motion-safe:animate-pulse";
