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

export type IssueLifecycleState = "backlog" | "unstarted" | "started" | "completed" | "cancelled";

export const issueTransitions = {
  backlog: { Start: "started", Cancel: "cancelled" },
  unstarted: {
    Start: "started",
    Cancel: "cancelled",
    Backlog: "backlog",
  },
  started: {
    Complete: "completed",
    Cancel: "cancelled",
    Unstart: "unstarted",
    Backlog: "backlog",
  },
  completed: { Reopen: "backlog" },
  cancelled: { Reopen: "backlog" },
} as const satisfies Record<
  IssueLifecycleState,
  Partial<Record<IssueEventName, IssueLifecycleState>>
>;

export const nextIssueState = (
  state: IssueLifecycleState,
  event: IssueEventName,
): IssueLifecycleState | null =>
  issueTransitions[state][event as keyof (typeof issueTransitions)[typeof state]] ?? null;

export const issueEventForTarget = (
  state: IssueLifecycleState,
  target: IssueLifecycleState,
): IssueEventName | null => {
  const entry = Object.entries(issueTransitions[state]).find(
    ([, destination]) => destination === target,
  );
  return (entry?.[0] as IssueEventName | undefined) ?? null;
};

const states = Object.fromEntries(
  Object.entries(issueTransitions).map(([state, transitions]) => {
    const on = Object.fromEntries(
      Object.entries(transitions).map(([event, target]) => [event, { target }]),
    );
    return state === "started"
      ? [state, { entry: () => ({ context: { everStarted: true } }), on }]
      : [state, { on }];
  }),
);

export const issueLifecycle = setupEffect().createMachine({
  id: "issueLifecycle",
  initial: "backlog",
  context: { everStarted: false },
  states,
});
