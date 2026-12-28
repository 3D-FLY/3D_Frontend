/**
 * The dashboards, login and registration exist only in development and on the demo site (VITE_SHOW_DASHBOARDS="true").
 * This hides them from the public build. It does not protect the demo site: anyone with its address can open it.
 */
export const SHOW_DASHBOARDS = import.meta.env.DEV || import.meta.env.VITE_SHOW_DASHBOARDS === "true";

/** Where "Join Now" leads. Registration is a demo screen, so the public site uses the real Join form. */
export const JOIN_PATH = SHOW_DASHBOARDS ? "/register" : "/join";
