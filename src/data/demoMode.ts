/**
 * Shows states that need a server, in development only. Add one to the address and load the page:
 * `?demo=fail` (every action fails once, Try Again works), `?demo=empty` (a new account), `?demo=loading` (slow pages).
 * It stays on while moving between pages, until a page is loaded without it.
 */
const param = import.meta.env.DEV ? new URLSearchParams(window.location.search).get("demo") : null;

export const isDemoEmpty = param === "empty";
export const isDemoLoading = param === "loading";
const isDemoFail = param === "fail";

/** How long a slow page or card takes with `?demo=loading`. */
export const DEMO_LOADING_MS = 2500;

/** Stands in for the server's answer, so the waiting state can be seen. */
const DEMO_ANSWER_MS = 600;

/** Asks the (future) server to do something. False means it failed. */
export function sendToServer(isRetry: boolean): Promise<boolean> {
  return new Promise((resolve) => setTimeout(() => resolve(!isDemoFail || isRetry), DEMO_ANSWER_MS));
}
