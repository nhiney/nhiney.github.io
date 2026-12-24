import type { ShipmentStage } from "./rules";

// The one link from the page to the 3D scene: controls write, the render loop reads.
// Kept outside React so scrolling and playing never re-render the page for the canvas.
const START = {
  shipment: "missing" as ShipmentStage,
  counted: [true, true, true, false, false, false, false] as boolean[],
  pass: false,
  slot: null as number | null,
  speaking: false,
  /** Raised by one each time the visitor blows on the last dandelion. */
  blown: 0,
  /** What they typed, for the seeds to write. It never leaves the page. */
  words: "",
};

export const signals = { version: 0, ...START };

/** The controls start over when the page is opened again, so the scene must too. */
export function resetSignals() {
  Object.assign(signals, START);
}

export function signal(patch: Partial<Omit<typeof signals, "version">>) {
  Object.assign(signals, patch);
  signals.version++;
  window.dispatchEvent(new Event("journey:signal"));
}
