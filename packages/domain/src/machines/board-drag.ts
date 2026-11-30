import { setupEffect } from "@xstate/effect";

export const DragEvent = {
  Grab: "Grab",
  Hover: "Hover",
  Drop: "Drop",
  Fail: "Fail",
  Cancel: "Cancel",
  Reset: "Reset",
} as const;

export type DragEventName = (typeof DragEvent)[keyof typeof DragEvent];

export const boardDrag = setupEffect().createMachine({
  id: "boardDrag",
  initial: "idle",
  context: { everGrabbed: false },
  states: {
    idle: {
      on: {
        [DragEvent.Grab]: { target: "dragging" },
      },
    },
    dragging: {
      entry: () => ({ context: { everGrabbed: true } }),
      on: {
        [DragEvent.Hover]: { target: "dragging" },
        [DragEvent.Drop]: { target: "dropping" },
        [DragEvent.Fail]: { target: "error" },
        [DragEvent.Cancel]: { target: "idle" },
      },
    },
    dropping: {
      on: {
        [DragEvent.Reset]: { target: "idle" },
        [DragEvent.Fail]: { target: "error" },
      },
    },
    error: {
      on: { [DragEvent.Reset]: { target: "idle" } },
    },
  },
});

export type BoardDragState = keyof typeof boardDrag.states;
