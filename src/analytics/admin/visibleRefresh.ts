/** A dashboard left in a background tab must not continue loading its queries. */
export function installVisibleRefresh(
  doc: Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">,
  timers: Pick<Window, "setInterval" | "clearInterval">,
  refresh: () => void,
  intervalMs: number,
): () => void {
  let interval: number | undefined;

  function stop() {
    if (interval === undefined) return;
    timers.clearInterval(interval);
    interval = undefined;
  }

  function reconcile() {
    if (doc.visibilityState !== "visible") { stop(); return; }
    if (interval !== undefined) return;
    interval = timers.setInterval(() => {
      if (doc.visibilityState === "visible") refresh();
    }, intervalMs);
  }

  doc.addEventListener("visibilitychange", reconcile);
  reconcile();
  return () => {
    stop();
    doc.removeEventListener("visibilitychange", reconcile);
  };
}
