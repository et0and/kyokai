import { setupEffect } from "@xstate/effect";

export const AuthEvent = {
  SignIn: "SignIn",
  Success: "Success",
  Failure: "Failure",
  SignOut: "SignOut",
} as const;

export type AuthEventName = (typeof AuthEvent)[keyof typeof AuthEvent];

export const authSession = setupEffect().createMachine({
  id: "authSession",
  initial: "signedOut",
  context: { everAttempted: false },
  states: {
    signedOut: {
      on: {
        [AuthEvent.SignIn]: { target: "signingIn" },
      },
    },
    signingIn: {
      entry: () => ({ context: { everAttempted: true } }),
      on: {
        [AuthEvent.Success]: { target: "signedIn" },
        [AuthEvent.Failure]: { target: "failed" },
        [AuthEvent.SignOut]: { target: "signedOut" },
      },
    },
    signedIn: {
      on: { [AuthEvent.SignOut]: { target: "signedOut" } },
    },
    failed: {
      on: {
        [AuthEvent.SignIn]: { target: "signingIn" },
        [AuthEvent.SignOut]: { target: "signedOut" },
      },
    },
  },
});

export type AuthSessionState = keyof typeof authSession.states;
