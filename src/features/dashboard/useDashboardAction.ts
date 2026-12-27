import { useEffect, useRef, useState } from "react";
import { getStatusConfig, type OrderStatusKey } from "../../constants/orderStatusConfig.js";
import { sendToServer } from "../../data/demoMode.js";
import type { ActionBarNotice } from "./components/ActionBar.js";
import { announceNotice } from "./useNotice.js";

const UNDO_MS = 8000;
const PLAIN_MS = 4000;

interface DashboardAction {
  /** What the action is about, e.g. the order id. Only its own buttons wait. */
  key: string;
  /** Changes the data and returns the way back. Without a way back there is no Undo. */
  apply: () => (() => void) | void;
  /** e.g. "Order #0041 accepted" */
  done: string;
  /** e.g. "Couldn't accept #0041. Try again." */
  failed: string;
}

/**
 * Actions that change data at once and put it back when the server says no.
 * Give `notice` to `ActionBar`, and disable the buttons while `isBusy(key)`.
 */
export function useDashboardAction() {
  const [busyKeys, setBusyKeys] = useState<string[]>([]);
  const busyRef = useRef(new Set<string>());
  const [notice, setNotice] = useState<ActionBarNotice | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // A failure stays until it is closed or retried.
  useEffect(() => {
    if (!notice || notice.onRetry) return;
    const timer = setTimeout(() => setNotice(null), notice.onUndo ? UNDO_MS : PLAIN_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const setBusy = (key: string, busy: boolean) => {
    if (busy) busyRef.current.add(key);
    else busyRef.current.delete(key);
    setBusyKeys([...busyRef.current]);
  };

  // The answer may come after the user moved to another page.
  const show = (next: ActionBarNotice) => (mounted.current ? setNotice(next) : announceNotice(next.text));

  const showDone = (action: DashboardAction, undo: (() => void) | void) =>
    show({
      text: action.done,
      ...(undo && {
        onUndo: () => {
          undo();
          setNotice(null);
        },
      }),
    });

  /** For a button: the change shows at once. */
  const run = async (action: DashboardAction, isRetry = false) => {
    if (busyRef.current.has(action.key)) return;
    const undo = action.apply();
    setNotice(null);
    setBusy(action.key, true);
    const ok = await sendToServer(isRetry);
    if (!ok) undo?.();
    setBusy(action.key, false);
    if (ok) showDone(action, undo);
    else show({ text: action.failed, onRetry: () => void run(action, true), onClose: () => setNotice(null) });
  };

  /** For a dialog, which stays open until the answer: the change comes after it. See `useDialogSubmit`. */
  const runFromDialog = async (action: DashboardAction, isRetry: boolean): Promise<boolean> => {
    const ok = await sendToServer(isRetry);
    if (ok) showDone(action, action.apply());
    return ok;
  };

  return { run, runFromDialog, isBusy: (key: string) => busyKeys.includes(key), notice: notice ?? undefined };
}

/** Sending, failure and Try Again of a dialog with one text field. The typed text stays after a failure. */
export function useDialogSubmit(onSubmit: (isRetry: boolean) => Promise<boolean>, onClose: () => void) {
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const submit = async () => {
    if (state === "sending") return;
    setState("sending");
    if (await onSubmit(state === "failed")) onClose();
    else setState("failed");
  };
  return {
    sending: state === "sending",
    failed: state === "failed",
    submit: () => void submit(),
    /** Closing waits for the answer. */
    close: () => {
      if (state !== "sending") onClose();
    },
  };
}

export function statusFailedText(orderId: string, next: OrderStatusKey): string {
  const what = next === "accepted" ? `accept ${orderId}` : `change ${orderId} to ${getStatusConfig(next).label}`;
  return `Couldn't ${what}. Try again.`;
}
