import { Html } from "@effect/ui/html";
import * as Domain from "@kyokai/domain";
import { issueEventForTarget, nextDragState } from "@kyokai/domain";
import { styles } from "@kyokai/ui";
import * as stylex from "@stylexjs/stylex";
import { Schema } from "effect";
import { Badge } from "./vendor/effect-ui/fluid/badge";
import { Button } from "./vendor/effect-ui/fluid/button";
import { Sparkline } from "./vendor/effect-ui/charts/sparkline";
import {
  IssueCreated,
  IssueTransitioned,
  LoadProjects,
  LoadSession,
  ProjectCreated,
  SignIn,
} from "./commands";
import { AppMessage, AppModel, type AppModelType } from "./messages";

type StyleSet = (typeof styles)[keyof typeof styles];

const cls = (...values: ReadonlyArray<StyleSet | false | null | undefined>): string =>
  stylex.props(...values).className ?? "";

const initialModel: AppModelType = {
  phase: "loading",
  session: null,
  projects: [],
  issues: [],
  view: "projects",
  activeProjectId: null,
  selectedIssueId: null,
  draftTitle: "",
  draftProjectName: "",
  error: "",
};

export const AppDef = Html.component({
  name: "App",
  model: AppModel,
  message: AppMessage,
});

export const App = AppDef.make({
  init: ($) => $.set(initialModel).run(LoadSession.make()),

  update: {
    SucceededLoadSession: ($, { session }) =>
      $.evolve({ phase: "ready", session }).run(LoadProjects.make()),

    SucceededLoadProjects: ($, { projects, issues }) =>
      $.evolve({
        projects: (current) => [
          ...current.filter((project) => !projects.some((loaded) => loaded.id === project.id)),
          ...projects,
        ],
        issues: (current) => [
          ...current.filter((issue) => !issues.some((loaded) => loaded.id === issue.id)),
          ...issues,
        ],
      }),

    FailedLoad: ($, { reason }) => $.evolve({ phase: "error", error: reason }),

    ClickedSignIn: ($) => $.run(SignIn.make()),

    SucceededSignIn: ($, { session }) =>
      $.evolve({ phase: "ready", session }).run(LoadProjects.make()),

    ClickedView: ($, { view }) => $.evolve({ view }),

    ClickedProject: ($, { id }) => $.evolve({ activeProjectId: id, view: "issues" }),

    ClickedIssue: ($, { id }) => $.evolve({ selectedIssueId: id }),

    UpdatedDraftTitle: ($, { value }) => $.evolve({ draftTitle: value }),

    UpdatedProjectName: ($, { value }) => $.evolve({ draftProjectName: value }),

    ClickedCreateProject: ($) => $.run(ProjectCreated.make({ name: $.model.draftProjectName })),

    SucceededCreateProject: ($, { project }) =>
      $.evolve({
        projects: (projects) => [...projects, project],
        draftProjectName: "",
      }),

    ClickedCreateIssue: ($) =>
      $.run(
        IssueCreated.make({
          title: $.model.draftTitle,
          projectId: $.model.activeProjectId,
        }),
      ),

    SucceededCreateIssue: ($, { issue }) =>
      $.evolve({
        issues: (issues) => [...issues, issue],
        draftTitle: "",
      }),

    ClickedTransition: ($, { event }) =>
      $.model.selectedIssueId === null
        ? $.model
        : $.run(
            IssueTransitioned.make({
              id: $.model.selectedIssueId,
              event,
            }),
          ),

    DroppedOnColumn: ($, { issueId, group }) => {
      const issue = $.model.issues.find((item) => item.id === issueId);
      const session = $.model.session;
      if (issue === undefined || session === null) return $.model;
      const current = session.config.states.find((state) => state.id === issue.stateId);
      if (current === undefined) return $.model;
      if (nextDragState("dragging", "Drop") !== "dropping") return $.model;
      const event = issueEventForTarget(current.group, group);
      if (event === null) return $.model;
      return $.run(IssueTransitioned.make({ id: issueId, event }));
    },

    SucceededTransition: ($, { id, stateId }) =>
      $.evolve({
        issues: (issues) =>
          issues.map((issue) => (issue.id === id ? { ...issue, stateId } : issue)),
      }),

    FailedAction: ($, { reason }) => $.evolve({ error: reason }),
  },
  view: (h, model) => {
    const applyBranding = () => {
      const root = document.documentElement.style;
      root.colorScheme = "light dark";
      root.setProperty("--accent", "#5C73A9");
      root.setProperty("--foreground", "#0f0f10");
      root.setProperty("--background", "#ffffff");
      root.setProperty("--card", "#ffffff");
      root.setProperty("--muted-foreground", "#5d6265");
      root.setProperty("--border", "#d5d7d9");
      root.setProperty("--active", "#eaebec");
      root.setProperty("--hover", "#f9f9f9");
      root.setProperty("--destructive", "#bf2c22");
      root.setProperty("--focus-ring", "#5C73A9");
      root.setProperty("--font-sans", "Inter, system-ui, sans-serif");
      if (model.session !== null) {
        const branding = model.session.config.branding;
        root.setProperty("--kyokai-primary", branding.primaryColor);
        root.setProperty("--kyokai-accent", branding.accentColor);
        root.setProperty("--kyokai-font", branding.fontFamily);
      }
      return h.div;
    };

    const name = model.session?.config.branding.productName ?? "kyōkai";
    const initial = name.slice(0, 2).toUpperCase();

    const navigation = () =>
      h.div.class(cls(styles.sidebar)).children(
        h.div.class(cls(styles.sidebarLabel)).children("WORK"),
        Button(h, {
          children: ["New work item"],
          variant: "primary",
          className: cls(styles.button, styles.buttonPrimary),
          shape: "sharp",
          buttonSize: "default",
          onPress: AppMessage.ClickedView({ view: "issues" }),
        }),
        h.div.class(cls(styles.navItem)).children("Home"),
        h.div.class(cls(styles.navItem)).children("Drafts"),
        h.div.class(cls(styles.navItem)).children("Your work"),
        h.div.class(cls(styles.navItem)).children("Stickies"),
        h.div.class(cls(styles.sidebarLabel)).children("Workspace"),
        h.div.class(cls(styles.navItem)).children("Projects"),
        h.div.class(cls(styles.navItem)).children("Initiatives"),
        h.div.class(cls(styles.navItem)).children("Dashboards"),
        h.div.class(cls(styles.sidebarLabel)).children("Projects"),
        ...model.projects.map((project) =>
          h.div
            .key(project.id)
            .class(
              cls(styles.navItem, model.activeProjectId === project.id && styles.navItemActive),
            )
            .on("click", AppMessage.ClickedProject({ id: project.id }))
            .children(project.name),
        ),
        h.div.class(cls(styles.footerChip)).children("Business"),
      );

    const toolbar = () =>
      h.div.class(cls(styles.toolbar)).children(
        h.span.class(cls(styles.breadcrumb)).children("Projects"),
        h.span.class(cls(styles.breadcrumbStrong)).children(" / "),
        h.span
          .class(cls(styles.breadcrumbStrong))
          .children(model.view === "board" ? "Board" : "Work items"),
        Badge(h, {
          color: "blue",
          shape: "sharp",
          badgeSize: "sm",
          className: cls(styles.badge),
          children: [String(model.issues.length)],
        }),
        h.div.class(cls(styles.topSpacer)),
        h.button
          .class(cls(styles.button, model.view === "issues" && styles.navItemActive))
          .on("click", AppMessage.ClickedView({ view: "issues" }))
          .children("List"),
        h.button
          .class(cls(styles.button, model.view === "board" && styles.navItemActive))
          .on("click", AppMessage.ClickedView({ view: "board" }))
          .children("Board"),
      );

    const issueList = () =>
      model.session === null
        ? h.div.class(cls(styles.empty)).children("Loading your workspace")
        : h.div.class(cls(styles.page)).children(
            h.div.class(cls(styles.pageTitle)).children("Work items"),
            h.div
              .class(cls(styles.pageSubtitle))
              .children("Create and track work across your projects."),
            h.div.class(cls(styles.formRow)).children(
              h.input
                .class(cls(styles.input))
                .attr("aria-label", "Work item title")
                .attr("placeholder", "Work item title")
                .value(model.draftTitle)
                .on("input", ({ value }: { value: string }) =>
                  AppMessage.UpdatedDraftTitle({ value }),
                ),
              Button(h, {
                children: ["Add work item"],
                variant: "primary",
                className: cls(styles.button, styles.buttonPrimary),
                shape: "sharp",
                buttonSize: "default",
                onPress: AppMessage.ClickedCreateIssue(),
              }),
            ),
            ...model.issues.map((issue) =>
              h.div
                .key(issue.id)
                .class(cls(styles.row, model.selectedIssueId === issue.id && styles.rowSelected))
                .on("click", AppMessage.ClickedIssue({ id: issue.id }))
                .children(
                  h.span.class(cls(styles.issueId)).children(`KY-${issue.number}`),
                  h.span.class(cls(styles.issueTitle)).children(issue.title),
                ),
            ),
          );

    const board = () =>
      h.div.class(cls(styles.board)).children(
        ...(model.session?.config.states ?? []).map((state) =>
          h.div
            .key(state.id)
            .class(cls(styles.column))
            .attr("data-testid", `board-column-${state.group}`)
            .dropTarget({
              accepts: ["application/x-kyokai-issue"],
              dropEffect: "move",
            })
            .on("drop", ({ data }) => {
              const id = data["application/x-kyokai-issue"];
              return id === undefined
                ? undefined
                : AppMessage.DroppedOnColumn({
                    issueId: Schema.decodeSync(Domain.IssueId)(id),
                    group: state.group,
                  });
            })
            .children(
              h.div
                .class(cls(styles.columnHeader))
                .children(
                  h.span
                    .class(cls(styles.stateDot))
                    .style({ "--kyokai-state-color": state.color })
                    .children(""),
                  h.span.children(state.name),
                  h.span.children(
                    String(model.issues.filter((issue) => issue.stateId === state.id).length),
                  ),
                ),
              ...model.issues
                .filter((issue) => issue.stateId === state.id)
                .map((issue) =>
                  h.div
                    .key(issue.id)
                    .class(cls(styles.issueCard))
                    .attr("data-testid", `issue-card-${issue.id}`)
                    .draggable({ "application/x-kyokai-issue": issue.id })
                    .on("click", AppMessage.ClickedIssue({ id: issue.id }))
                    .children(
                      h.div.children(`KY-${issue.number}`),
                      h.div.class(cls(styles.cardTitleRow)).children(issue.title),
                      h.div
                        .class(cls(styles.chipRow))
                        .children(
                          h.span.class(cls(styles.chip)).children(state.name),
                          h.span.class(cls(styles.chip)).children(issue.priority),
                        ),
                    ),
                ),
            ),
        ),
      );

    const projectGrid = () =>
      h.div.class(cls(styles.page)).children(
        h.div.class(cls(styles.pageTitle)).children("Projects"),
        h.div
          .class(cls(styles.pageSubtitle))
          .children("Browse and manage every project in this workspace."),
        h.div.class(cls(styles.formRow)).children(
          h.input
            .class(cls(styles.input))
            .attr("aria-label", "Project name")
            .attr("placeholder", "Project name")
            .value(model.draftProjectName)
            .on("input", ({ value }: { value: string }) =>
              AppMessage.UpdatedProjectName({ value }),
            ),
          Button(h, {
            children: ["Add Project"],
            variant: "primary",
            className: cls(styles.button, styles.buttonPrimary),
            shape: "sharp",
            buttonSize: "default",
            onPress: AppMessage.ClickedCreateProject(),
          }),
        ),
        Sparkline(h, {
          key: "issues-trend",
          props: {
            id: "issues-trend",
            kind: "area",
            data: model.issues.map((_, index) => ({
              label: String(index + 1),
              value: index + 1,
            })),
            ariaLabel: "Issues created over time",
            className: cls(styles.sparkline),
            color: "var(--kyokai-primary, #006399)",
            strokeWidth: 2,
            animationEasing: "ease-out",
            dot: false,
            endDot: true,
            interactive: false,
          },
        }),
        h.div.class(cls(styles.grid)).children(
          ...model.projects.map((project) =>
            h.div
              .key(project.id)
              .class(cls(styles.card))
              .on("click", AppMessage.ClickedProject({ id: project.id }))
              .children(
                h.div.class(cls(styles.cardCover)),
                h.div
                  .class(cls(styles.cardBody))
                  .children(
                    h.div.class(cls(styles.cardTitle)).children(project.name),
                    h.div.class(cls(styles.cardMeta)).children(project.key),
                    h.div
                      .class(cls(styles.chipRow))
                      .children(h.span.class(cls(styles.chip)).children(project.state)),
                  ),
              ),
          ),
        ),
      );

    const selected = model.issues.find((issue) => issue.id === model.selectedIssueId);

    const detail = () =>
      selected === undefined
        ? h.div
        : h.div.class(cls(styles.detail)).children(
            h.div.class(cls(styles.detailSection)).children("Work item"),
            h.div.class(cls(styles.detailTitle)).children(selected.title),
            h.div.class(cls(styles.detailSection)).children("State"),
            h.div.class(cls(styles.formRow)).children(
              Button(h, {
                children: ["Start"],
                variant: "secondary",
                className: cls(styles.button),
                shape: "sharp",
                buttonSize: "sm",
                onPress: AppMessage.ClickedTransition({ event: "Start" }),
              }),
              Button(h, {
                children: ["Complete"],
                variant: "secondary",
                className: cls(styles.button),
                shape: "sharp",
                buttonSize: "sm",
                onPress: AppMessage.ClickedTransition({ event: "Complete" }),
              }),
              Button(h, {
                children: ["Cancel"],
                variant: "secondary",
                className: cls(styles.button),
                shape: "sharp",
                buttonSize: "sm",
                onPress: AppMessage.ClickedTransition({ event: "Cancel" }),
              }),
            ),
            h.div.class(cls(styles.detailSection)).children("Priority"),
            h.div.children(selected.priority),
          );

    return (
      applyBranding() &&
      h.div.class(cls(styles.app)).children(
        h.div.class(cls(styles.topbar)).children(
          h.div
            .class(cls(styles.workspace))
            .children(
              h.span.class(cls(styles.workspaceMark)).children(initial),
              h.span.class(cls(styles.workspaceName)).children(name),
            ),
          h.div.class(cls(styles.search)).children("Search"),
          h.div.class(cls(styles.topSpacer)),
          h.span.class(cls(styles.headerButton)).children("Help"),
          h.span.class(cls(styles.headerButton)).children("AI assistant"),
          model.session === null
            ? Button(h, {
                children: ["Sign in with GitHub"],
                variant: "primary",
                className: cls(styles.button, styles.buttonPrimary),
                shape: "sharp",
                buttonSize: "default",
                onPress: AppMessage.ClickedSignIn(),
              })
            : h.div.class(cls(styles.avatar)).children(model.session.viewer.name.slice(0, 1)),
        ),
        h.div
          .class(cls(styles.body))
          .children(
            h.div
              .class(cls(styles.rail))
              .children(
                h.div.class(cls(styles.railItem, styles.railItemActive)).children("Work"),
                h.div.class(cls(styles.railItem)).children("Wiki"),
                h.div.class(cls(styles.railItem)).children("Settings"),
              ),
            navigation(),
            h.div
              .class(cls(styles.main))
              .children(
                toolbar(),
                h.div
                  .class(cls(styles.contentRow))
                  .children(
                    model.view === "projects"
                      ? projectGrid()
                      : model.view === "issues"
                        ? issueList()
                        : board(),
                    detail(),
                  ),
              ),
          ),
      )
    );
  },
});
