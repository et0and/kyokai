import { describe, expect, it } from "vitest";
import { IssueEvent, nextIssueState } from "./issue-lifecycle.ts";

describe("issue transitions", () => {
  it("starts an issue in the backlog", () => {
    expect(nextIssueState("backlog", IssueEvent.Start)).toBe("started");
  });

  it("refuses to complete an issue that never started", () => {
    expect(nextIssueState("backlog", IssueEvent.Complete)).toBe(null);
  });

  it("reopens a completed issue into the backlog", () => {
    expect(nextIssueState("completed", IssueEvent.Reopen)).toBe("backlog");
  });

  it("refuses to cancel an issue that is already completed", () => {
    expect(nextIssueState("completed", IssueEvent.Cancel)).toBe(null);
  });
});
