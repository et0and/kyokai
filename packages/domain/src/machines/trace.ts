import type { Observation } from "everystate";
import { createActor, type AnyActorLogic } from "xstate";

interface MachineFacts {
  readonly everStarted?: boolean | undefined;
  readonly everAttempted?: boolean | undefined;
  readonly everGrabbed?: boolean | undefined;
}

type DescribedSnapshot = {
  readonly value: unknown;
  readonly context: MachineFacts;
};

export const recordRun = (
  machine: AnyActorLogic,
  events: ReadonlyArray<string>,
  describe: (snapshot: DescribedSnapshot) => Record<string, string | boolean>,
): ReadonlyArray<Observation> => {
  const initial = describe(machine.getInitialSnapshot(undefined, undefined) as DescribedSnapshot);
  const actor = createActor(machine);
  actor.start();
  const observations: Array<Observation> = [{ state: initial }];
  for (const event of events) {
    actor.send({ type: event } as never);
    const snapshot = actor.getSnapshot();
    observations.push({
      action: event,
      state: describe({
        value: snapshot.value,
        context: snapshot.context as MachineFacts,
      }),
    });
  }
  return observations;
};
