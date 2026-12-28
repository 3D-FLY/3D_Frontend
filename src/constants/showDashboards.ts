/**
 * The dashboards, login and registration are in every build. Exactly VITE_HIDE_DASHBOARDS="true" leaves them out.
 * They have no real sign-in: anyone with the address can open them, so they may hold mock data only.
 */
export const SHOW_DASHBOARDS = import.meta.env.VITE_HIDE_DASHBOARDS !== "true";
