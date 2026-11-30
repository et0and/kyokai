import { setupEffect } from "@xstate/effect";

export const IssueEvent = {
  Start: "Start",
  Complete: "Complete",
  Cancel: "Cancel",
  Reopen: "Reopen",
  Unstart: "Unstart",
  Backlog: "Backlog",
} as const;

export type IssueEventName = (typeof IssueEvent)[keyof typeof IssueEvent];

export const issueLifecycle = setupEffect().createMachine({
  id: "issueLifecycle",
  initial: "backlog",
  context: { everStarted: false },
  states: {
    backlog: {
      on: {
        [IssueEvent.Start]: { target: "started" },
        [IssueEvent.Cancel]: { target: "cancelled" },
      },
    },
    unstarted: {
      on: {
        [IssueEvent.Start]: { target: "started" },
        [IssueEvent.Cancel]: { target: "cancelled" },
        [IssueEvent.Backlog]: { target: "backlog" },
      },
    },
    started: {
      entry: () => ({ context: { everStarted: true } }),
      on: {
        [IssueEvent.Complete]: { target: "completed" },
        [IssueEvent.Cancel]: { target: "cancelled" },
        [IssueEvent.Unstart]: { target: "unstarted" },
        [IssueEvent.Backlog]: { target: "backlog" },
      },
    },
    completed: {
      on: { [IssueEvent.Reopen]: { target: "backlog" } },
    },
    cancelled: {
      on: { [IssueEvent.Reopen]: { target: "backlog" } },
    },
  },
});

export type IssueLifecycleState = keyof typeof issueLifecycle.states;
