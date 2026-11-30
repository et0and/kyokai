import { setupEffect } from "@xstate/effect";

export const ProjectEvent = {
  Start: "Start",
  Pause: "Pause",
  Resume: "Resume",
  Complete: "Complete",
  Cancel: "Cancel",
  Reopen: "Reopen",
} as const;

export type ProjectEventName =
  (typeof ProjectEvent)[keyof typeof ProjectEvent];

export const projectLifecycle = setupEffect().createMachine({
  id: "projectLifecycle",
  initial: "planned",
  context: { everStarted: false },
  states: {
    planned: {
      on: {
        [ProjectEvent.Start]: { target: "inProgress" },
        [ProjectEvent.Cancel]: { target: "cancelled" },
      },
    },
    inProgress: {
      entry: () => ({ context: { everStarted: true } }),
      on: {
        [ProjectEvent.Pause]: { target: "paused" },
        [ProjectEvent.Complete]: { target: "completed" },
        [ProjectEvent.Cancel]: { target: "cancelled" },
      },
    },
    paused: {
      on: {
        [ProjectEvent.Resume]: { target: "inProgress" },
        [ProjectEvent.Cancel]: { target: "cancelled" },
      },
    },
    completed: {
      on: { [ProjectEvent.Reopen]: { target: "planned" } },
    },
    cancelled: {
      on: { [ProjectEvent.Reopen]: { target: "planned" } },
    },
  },
});

export type ProjectLifecycleState = keyof typeof projectLifecycle.states;
