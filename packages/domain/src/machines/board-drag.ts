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

export type BoardDragState = "idle" | "dragging" | "dropping" | "error";

export const dragTransitions = {
  idle: { Grab: "dragging" },
  dragging: {
    Hover: "dragging",
    Drop: "dropping",
    Fail: "error",
    Cancel: "idle",
  },
  dropping: { Reset: "idle", Fail: "error" },
  error: { Reset: "idle" },
} as const satisfies Record<BoardDragState, Partial<Record<DragEventName, BoardDragState>>>;

export const nextDragState = (state: BoardDragState, event: DragEventName): BoardDragState | null =>
  dragTransitions[state][event as keyof (typeof dragTransitions)[typeof state]] ?? null;

const states = Object.fromEntries(
  Object.entries(dragTransitions).map(([state, transitions]) => {
    const on = Object.fromEntries(
      Object.entries(transitions).map(([event, target]) => [event, { target }]),
    );
    return state === "dragging"
      ? [state, { entry: () => ({ context: { everGrabbed: true } }), on }]
      : [state, { on }];
  }),
);

export const boardDrag = setupEffect().createMachine({
  id: "boardDrag",
  initial: "idle",
  context: { everGrabbed: false },
  states,
});
