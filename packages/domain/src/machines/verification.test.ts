import { readFileSync } from "node:fs";
import { check, conform } from "everystate";
import { describe, expect, it } from "vitest";
import { AuthEvent, authSession } from "./auth-session.ts";
import { boardDrag, DragEvent } from "./board-drag.ts";
import { issueLifecycle, IssueEvent } from "./issue-lifecycle.ts";
import { ProjectEvent, projectLifecycle } from "./project-lifecycle.ts";
import type { Observation } from "everystate";
import { recordRun } from "./trace.ts";

const specRoot = new URL("../../specs/", import.meta.url);

const readSpec = (name: string) => ({
  root: name,
  modules: {
    [name]: readFileSync(new URL(`${name}.tla`, specRoot), "utf8"),
  },
  config: readFileSync(new URL(`${name}.cfg`, specRoot), "utf8"),
});

const describeIssue = (snapshot: {
  readonly value: unknown;
  readonly context: {
    everStarted?: boolean | undefined;
    everAttempted?: boolean | undefined;
    everGrabbed?: boolean | undefined;
  };
}) => ({
  state: String(snapshot.value),
  everStarted: snapshot.context.everStarted === true,
});

const describeProject = (snapshot: {
  readonly value: unknown;
  readonly context: {
    everStarted?: boolean | undefined;
    everAttempted?: boolean | undefined;
    everGrabbed?: boolean | undefined;
  };
}) => ({
  state: String(snapshot.value),
  everStarted: snapshot.context.everStarted === true,
});

const describeAuth = (snapshot: {
  readonly value: unknown;
  readonly context: {
    everStarted?: boolean | undefined;
    everAttempted?: boolean | undefined;
    everGrabbed?: boolean | undefined;
  };
}) => ({
  state: String(snapshot.value),
  everAttempted: snapshot.context.everAttempted === true,
});

const describeDrag = (snapshot: {
  readonly value: unknown;
  readonly context: {
    everStarted?: boolean | undefined;
    everAttempted?: boolean | undefined;
    everGrabbed?: boolean | undefined;
  };
}) => ({
  state: String(snapshot.value),
  everGrabbed: snapshot.context.everGrabbed === true,
});

const assertModel = (name: string) => {
  const { result } = check(readSpec(name));
  expect(result.status, JSON.stringify(result.trace ?? [])).toBe("ok");
};

const assertConformance = (name: string, observations: ReadonlyArray<Observation>) => {
  const spec = readSpec(name);
  const result = conform({ ...spec, trace: observations as Observation[] });
  expect(result.status, JSON.stringify({ message: result.message, failed: result.failed })).toBe(
    "conforms",
  );
};

describe("everystate model checking", () => {
  it.each(["IssueLifecycle", "ProjectLifecycle", "AuthSession", "BoardDrag"])(
    "checks every reachable state of %s",
    (name) => {
      assertModel(name);
    },
  );

  it("catches a broken invariant when a guard is removed", () => {
    const spec = readSpec("IssueLifecycle");
    const { result } = check({
      ...spec,
      config: `${spec.config}\nINVARIANT NeverCompleted\n`,
      modules: {
        ...spec.modules,
        IssueLifecycle: (spec.modules.IssueLifecycle ?? "").replace(
          "====",
          'NeverCompleted == state /= "completed"\n====',
        ),
      },
    });
    expect(result.status).toBe("invariant");
    expect(result.name).toBe("NeverCompleted");
  });
});

describe("XState runs conform to the checked models", () => {
  it("issue lifecycle follows the model", () => {
    assertConformance(
      "IssueLifecycle",
      recordRun(
        issueLifecycle,
        [
          IssueEvent.Start,
          IssueEvent.Complete,
          IssueEvent.Reopen,
          IssueEvent.Cancel,
          IssueEvent.Reopen,
          IssueEvent.Start,
          IssueEvent.Backlog,
        ],
        describeIssue,
      ),
    );
  });

  it("project lifecycle follows the model", () => {
    assertConformance(
      "ProjectLifecycle",
      recordRun(
        projectLifecycle,
        [
          ProjectEvent.Start,
          ProjectEvent.Pause,
          ProjectEvent.Resume,
          ProjectEvent.Complete,
          ProjectEvent.Reopen,
          ProjectEvent.Cancel,
        ],
        describeProject,
      ),
    );
  });

  it("auth session follows the model", () => {
    assertConformance(
      "AuthSession",
      recordRun(
        authSession,
        [
          AuthEvent.SignIn,
          AuthEvent.Success,
          AuthEvent.SignOut,
          AuthEvent.SignIn,
          AuthEvent.Failure,
          AuthEvent.SignIn,
          AuthEvent.Success,
        ],
        describeAuth,
      ),
    );
  });

  it("board drag follows the model", () => {
    assertConformance(
      "BoardDrag",
      recordRun(
        boardDrag,
        [
          DragEvent.Grab,
          DragEvent.Hover,
          DragEvent.Drop,
          DragEvent.Reset,
          DragEvent.Grab,
          DragEvent.Fail,
          DragEvent.Reset,
        ],
        describeDrag,
      ),
    );
  });
});
