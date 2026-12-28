// src/components/ScrollToTop.tsx
import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Scroll position of each history entry, for Back in the dashboards. Lost on reload. */
const positions = new Map<string, number>();

export default function ScrollToTop() {
  const { pathname, key } = useLocation();
  const isBack = useNavigationType() === "POP";
  const keyRef = useRef(key);

  useLayoutEffect(() => {
    keyRef.current = key;
  }, [key]);

  useEffect(() => {
    const save = () => positions.set(keyRef.current, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, []);

  // מונע מהדפדפן לשמור/לשחזר מיקום גלילה
  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
  }, []);

  // מעבר בין עמודים
  useEffect(() => {
    const isDashboard = pathname.startsWith("/dashboard");
    const saved = (isBack && isDashboard && positions.get(keyRef.current)) || 0;
    // The site scrolls smoothly by default (index.css); a dashboard page opens at its place at once.
    const scroll = () => window.scrollTo({ top: saved, behavior: isDashboard ? "instant" : "auto" });
    scroll();
    if (saved === 0) return;
    // A lazy page may still be growing: try again for a few frames until it is tall enough.
    let frame = 0;
    let tries = 0;
    const retry = () => {
      if (Math.abs(window.scrollY - saved) < 2 || tries++ > 30) return;
      scroll();
      frame = requestAnimationFrame(retry);
    };
    frame = requestAnimationFrame(retry);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  // רענון דף
  useEffect(() => {
    const handleBeforeUnload = () => window.scrollTo(0, 0);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  return null;
}