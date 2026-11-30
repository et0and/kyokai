import { BrowserHost } from "@effect/ui/html";
import { Effect, Layer } from "effect";
import { App, AppDef } from "./app.ts";
import {
  IssueCreated,
  IssueTransitioned,
  LoadProjects,
  LoadSession,
  ProjectCreated,
  SignIn,
} from "./commands.ts";
import "./index.css";

const Main = BrowserHost.mount(App, {}, document.getElementById("app")!);

Effect.runFork(
  Layer.launch(Main).pipe(
    Effect.provide(
      Layer.mergeAll(
        LoadSession.layer,
        SignIn.layer,
        LoadProjects.layer,
        IssueCreated.layer,
        ProjectCreated.layer,
        IssueTransitioned.layer,
      ),
    ),
  ),
);

export { AppDef };
