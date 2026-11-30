# Plane visual design spec

Goal. Rebuild a Plane-like project management UI with measured values where possible.

Evidence labels:

- **Measured** — read from computed styles, source tokens, or pixels in a real screenshot.
- **Derive** — converted from an oklch source token to hex with a standard OKLab to sRGB transform.
- **Infer** — estimated from screenshot proportions. Treat as a starting point.

Sources:

- `@makeplane/propel@0.9.11` `dist/styles/variables.css` (npm). Plane's current design token package.
- `plane.so` marketing site computed styles, browser, 2026-11-30.
- `app.plane.so/sign-in`, `app.plane.so/sign-up`, `demo.plane.so` computed styles, browser, 2026-11-30.
- `plane.so/view-demo` chapter frames, 1280x720, published by Plane.
- `docs.plane.so` tutorial screenshots, mostly 2x density.
- `plane.so/project-management` product screenshots.
- `makeplane/plane` repo, `preview` branch, for sidebar resize bounds.

The live app requires login. `demo.plane.so` also requires an email code. No account was created. All app screens below come from Plane-owned screenshots, not from a logged-in session.

## 1. Tokens

### Color, light app

All values from Propel tokens. Hex values are derived from the token oklch values.

| Role                  | Token                                | oklch                             | Hex                |
| --------------------- | ------------------------------------ | --------------------------------- | ------------------ |
| Canvas behind panels  | `--bg-canvas` = neutral-300          | 0.9614 0.0013 286.38              | #f2f2f3            |
| Panel surface         | `--bg-surface-1` = neutral-white     | 1 0 0                             | #ffffff            |
| Subtle layer          | `--bg-layer-1` = neutral-200         | 0.9821 0 0                        | #f9f9f9            |
| Layer hover           | `--bg-layer-1-hover` = neutral-300   | 0.9614 0.0013 286.38              | #f2f2f3            |
| Layer active/selected | `--bg-layer-1-active` = neutral-400  | 0.9396 0.0017 247.84              | #eaebec            |
| Border subtle         | `--border-subtle` = neutral-400      | 0.9396 0.0017 247.84              | #eaebec            |
| Border strong         | `--border-strong` = neutral-600      | 0.8782 0.0035 247.86              | #d5d7d9            |
| Text primary          | `--txt-primary` = neutral-1200       | 0.1689 0.0021 286.18              | #0f0f10            |
| Text secondary        | `--txt-secondary` = neutral-1100     | 0.3225 0.0045 219.62              | #313435            |
| Text tertiary         | `--txt-tertiary` = neutral-1000      | 0.4176 0.0072 239.98              | #494d50            |
| Text placeholder      | `--txt-placeholder` = neutral-900    | 0.4928 0.0079 233.77              | #5d6265            |
| Brand primary         | `--brand-default`                    | 0.4799 0.1158 242.91              | #006399            |
| Brand hover           | `--brand-900`                        | 0.4347 0.104093 242.4823          | #005685            |
| Brand active          | `--brand-1000`                       | 0.3399 0.0783 240.32              | #003c5c            |
| Brand subtle bg       | `--brand-200`                        | 0.9715 0.0167 230.9               | #ebf8ff            |
| Blue link             | `--txt-link-primary` = brand-default | 0.4799 0.1158 242.91              | #006399            |
| Backdrop              | `--bg-backdrop` = alpha-black-500    | oklch(0.1482 0.0034 196.79 / 30%) | rgba(22,24,28,.30) |

Measured cross-check. The primary button in `video-poster.png` samples #006399. That matches `--brand-default`. The icon rail in the same frame samples #f2f2f3. That matches `--bg-canvas`. The sidebar samples #ffffff. That matches `--bg-surface-1`.

### State and priority colors

Source. Propel `--state-*` and `--priority-*` tokens. Hex derived.

State group icon colors:

| Group            | Token           | Hex     |
| ---------------- | --------------- | ------- |
| Backlog          | `--state-steel` | #848890 |
| Unstarted / Todo | `--state-grey`  | #6a6e76 |
| Started          | `--state-amber` | #ce8509 |
| Completed        | `--state-green` | #3b9c4d |
| Cancelled        | `--state-slate` | #76829d |
| Monitoring       | `--state-blue`  | #3f76ff |

Priority icon colors:

| Priority | Token               | Hex     |
| -------- | ------------------- | ------- |
| Urgent   | `--priority-urgent` | #c0221f |
| High     | `--priority-high`   | #c2410c |
| Medium   | `--priority-medium` | #c2760c |
| Low      | `--priority-low`    | #2563eb |
| None     | `--priority-none`   | #7e858e |
| Unlit    | `--priority-unlit`  | #aeb4bd |

Label chip palette. Each chip uses a pale background and a strong text color.

| Name    | Background | Text and border |
| ------- | ---------- | --------------- |
| Indigo  | #e4ecfb    | #1a4eb7         |
| Emerald | #e4f6e9    | #25743b         |
| Grey    | #ededed    | #525252         |
| Crimson | #fbeae9    | #a5261d         |
| Yellow  | #f8e6bf    | #65490b         |
| Orange  | #fff0e5    | #a34400         |
| Pink    | #f5e6ef    | #943d73         |
| Purple  | #eceaf6    | #5d4cb3         |

Status/semantic backgrounds from tokens: success #2f934b, warning #bb4d00, danger #bf2c22. Corresponding subtle surfaces: success #e4f6e9, warning #fff0e5, danger #fbeae9.

### Dark auth palette

Measured from `app.plane.so/sign-in` and `app.plane.so/sign-up` computed styles.

| Role                       | oklch                            | Hex           |
| -------------------------- | -------------------------------- | ------------- |
| Page background            | `oklch(0.1689 0.0021 286.18)`    | #0f0f10       |
| Primary text               | `oklch(0.9235 0.001733 230.685)` | #e4e6e7       |
| Secondary text             | `oklch(0.8455 0.0035 230.72)`    | #cacdce       |
| Button and tile background | `oklch(0.2378 0.0029 230.83)`    | #1d1f20       |
| Button border              | `oklch(0.3415 0.0049 230.86)`    | #36393a       |
| Disabled button background | `oklch(0.3999 0.0059 230.87)`    | #45484a       |
| Link blue                  | sampled                          | about #3b9bff |

### Marketing palette

Measured from `plane.so/` computed styles.

| Element        | Value                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| Body font      | `satoshi`, 16px / 24px, weight 400                                                                            |
| Heading color  | `oklch(0.2378 0.0029 230.83)` = #1d1f20                                                                       |
| H1             | 58px / 75.4px, weight 430, letter spacing -1.74px                                                             |
| H2             | 44px / 57.2px, weight 430, letter spacing -1.32px                                                             |
| Primary button | `oklch(0.1472 0.0034 230.83)` = #090b0c, white text, Inter 14px/21px weight 500, padding 6px 12px, radius 8px |
| Mono           | IBM Plex Mono                                                                                                 |

Marketing and app differ. Marketing uses Satoshi and Inter. The app uses Inter Variable and IBM Plex Mono. Clone the app palette, not the marketing palette, for the product UI.

### Typography, app

Source. Propel `@theme` tokens.

- Body and heading family: `"Inter Variable", ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"`.
- Code family: `"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`.
- Weights: light 350, regular 450, medium 500, semibold 600, bold 700, heavy 800.
- Size scale: 8,9,10,11,12,13,14,15,16,17,18,19,20,21,24,27,28,32,40 px.
- Tracking: extra tight -0.004em, tight -0.002em, default 0, wide 0.002em.
- Body sizes all use line height 1.54. `body-md` 16px, `body-sm` 14px, `body-xs` 13px, `body-2xs` 12px.
- Headings: h1 32px/1.2, h2 28px/1.2, h3 24px/1.2, h4 20px/1.2, h5 18px/1.2, h6 16px/1.3.
- Auth pages measured at 14px / 21.56px, weight 500 for buttons and weight 450 for inputs.

Work item IDs and metadata chips use 12px or 13px. Work item titles use 14px weight 450 or 500. Section labels such as "Workspace" and "Projects" use 12px weight 500 in tertiary text.

### Radius, border, shadow

Source. Propel `@theme` tokens plus Tailwind v4 defaults.

- Radii: sm 4px, md 6px, lg 8px, xl 12px, 2xl 16px, 3xl 20px. Auth inputs and buttons use 6px. Modals and cards use 12px or 16px. List chips use 6px. Avatars are circles.
- Border widths: xs 0.5px, sm 1px, md 1.5px, lg 2px, xl 2.5px. Default 1px.
- Header height: `--height-header: 3.25rem` = 52px.
- Page padding: `--padding-page-x` and `--padding-page-y` = 1.35rem = 21.6px.
- Shadows:
  - raised-100 `0 1px 6px -1px rgb(41 47 61 / .03), 0 1px 4px 0 rgb(41 47 61 / .04)`
  - raised-200 `0 1px 2px -1px rgb(41 47 61 / .06), 0 1px 3px 0 rgb(41 47 61 / .05)`
  - raised-300 `0 2px 4px -1px rgb(41 47 61 / .04), 0 4px 6px -1px rgb(41 47 61 / .05)`
  - overlay-100 `0 10px 10px -5px rgb(41 47 61 / .04), 0 10px 40px -5px rgb(41 47 61 / .04)`
  - overlay-200 `0 10px 10px -10px rgb(41 47 61 / .04), 0 30px 60px -12px rgb(41 47 61 / .1)`
  - direction-left `-10px 0 30px -5px rgb(41 47 61 / .02), -5px 0 80px -5px rgb(41 47 61 / .04)`
  - direction-right `10px 0 30px -5px rgb(0 0 0 / .04), 5px 0 80px -5px rgb(0 0 0 / .04)`

### Control ladder

Measured from Propel tokens. One rung gives height, side padding, gap, glyph size, and radius.

| Rung | Height | Padding x | Gap | Glyph | Use                              |
| ---- | ------ | --------- | --- | ----- | -------------------------------- |
| xs   | 20px   | 6px       | 4px | 14px  | dense icon action                |
| sm   | 24px   | 8px       | 4px | 14px  | chip, small button               |
| md   | 28px   | 10px      | 6px | 16px  | default button and filter chip   |
| lg   | 32px   | 12px      | 6px | 16px  | auth button, main toolbar button |
| xl   | 36px   | 14px      | 6px | 16px  | large action                     |
| 2xl  | 40px   | 16px      | 8px | 20px  | primary CTA                      |

Bordered field insets: md 8px, lg 10px, xl 12px, 2xl 14px. Popup width floor 204px, ceiling 400px.

Measured from docs screenshots at 2x: form input 767x63 image px, or 383x32 CSS px, radius about 6px. List chip height 47 image px, or 24 CSS px. List row height 98 image px, or 49 CSS px.

## 2. Main app shell

The shell is a three-column band under one global top bar.

1. Global top bar, full width, height 52px. Light `#f2f2f3` in screenshots. Left: workspace switcher with a square initials avatar, workspace name, and a chevron. Center: a search field, about 256px wide, rounded 8px, with a `⌘K` hint. Right: mail icon, help icon, "AI assistant" button, and a round user avatar.
2. Icon rail, about 64px wide, canvas `#f2f2f3`. Vertical stack at x=0: Work, Wiki, AI, Desk, then Settings near the bottom. Each item is a 40px to 48px square with a 16px to 20px icon and a 10px to 11px caption under it. The active item gets a pale indigo tile `#e9ecf4` and a subtle border.
3. Sidebar, resizable 236px to 350px. Measured screenshots show about 280px to 300px. Surface `#ffffff`. Right border 1px `#eaebec`. Internal padding 12px.
4. Main content area, the remaining width. Surface `#ffffff` or `#f9f9f9` depending on view. Page padding 21.6px. Top area holds a breadcrumb and toolbar.

Source for resize bounds: `apps/web/components/sidebar/resizable-sidebar.tsx` in the repo defines `minWidth = 236` and `maxWidth = 350`. Sidebar width is inferred from screenshots.

Sidebar content order, measured from board screenshots:

- "Work" heading with a filter/sort icon and a collapse icon.
- Full-width "New work item" button, height 32px, border 1px `#d5d7d9`, radius 6px.
- Personal group: Home, Drafts, Your work, Stickies.
- "Workspace" label with chevron. Projects, Initiatives, Dashboards, More.
- "Projects" label with chevron. A list of projects with small emoji or color icons. The active nested item gets a `#f2f2f3` pill with radius 6px.
- Bottom fixed row: plan chip, for example "Business", with a small icon.

## 3. Screens to clone first

### A. Sign-in and sign-up

Files. `02-demo-landing.png`, `03-app-signin.png`, `04-app-signup.png`.

Background `#0f0f10`, full viewport. Plane wordmark at top left, 96x20 logo asset. Top-right link "New to Plane? Sign up" or "Already have an account? Sign in" in blue.

Centered form column, 360px wide. Left edge at 50% minus 180px. Vertical center around y=180 to y=430 in a 1280x577 viewport.

- Heading line one "Work in all dimensions." 20px, weight 500, white.
- Heading line two "Welcome back to Plane." or "Create your Plane account." 20px, weight 450, `#cacdce`.
- Email label 14px `#e4e6e7`, 8px above the input.
- Email input 360x34px measured, transparent background, 1px border that turns blue `#006399` on focus, radius 0 on the input itself, 14px weight 450, placeholder `name@company.com`.
- Continue button 360x32px, radius 6px, disabled `#45484a` with `#cacdce` text. Provider buttons use `#1d1f20` with a 1px `#36393a` border and `#e4e6e7` text. The enabled Continue state was not reachable without an email code.
- Sign-up only: three stacked provider buttons, each 360x32px, gap 8px, icon left, centered label. Google, GitHub, Single Sign-On. A divider row with "or" at center. Then the email form.
- Consent text 12px centered under the button, with underlined links.
- Footer: "Join 50,000+ teams building with Plane" and customer logos in one row.

### B. Workspace onboarding

Files. `docs-create-workspace-form.webp`, `docs-workspace-switcher-menu.webp`.

Create workspace form is centered on white with a 383px CSS column. Heading "Create your workspace" 24px to 28px, weight 500, at x≈167 CSS, y≈45 CSS. Three fields, each 383x32px, radius 6px, border `#d5d7d9`, label 14px weight 500 with a red asterisk. Vertical gap between fields about 55px CSS. Footer row at y≈369 CSS: primary 146x32px `#006399` "Create workspace" and secondary 96x32px "Go back" with border.

Workspace switcher is a 318px CSS wide popover anchored under the workspace name at top left. Radius 8px, shadow overlay-200, 1px border. Current workspace row has a pale `#f2f2f3` tile, square initials avatar 32px, role and member count in secondary text, checkmark at right, then "Settings" and "Invite members" small buttons. Divider, then other workspaces. Bottom group: Create workspace, Workspace invites, Sign out in danger red.

### C. Workspace projects

File. `docs-create-project-browse-all-projects.webp`.

Content header at top: "Projects > Browse all projects · 4", with a search icon, card/list toggle, filter button, "Display" button, and `#006399` "Add Project" button. Height 47px CSS, bottom border 1px `#eaebec`.

Card grid starts 20px below the header. Three columns at 2x screenshot scale: card width about 330px CSS, gap about 40px CSS. Each card has:

- Cover image 330x94 CSS at top. A 28px square emoji tile overlaps the cover at x=12, y=12, radius 6px, white background.
- Body with project name 16px weight 500 at 16px padding, ID 14px secondary below.
- Chips row. Each chip 24px high, 6px radius, 1px border, 12px text. Examples: state "Planning", priority "Medium" with a tiny bar icon, assignee avatar 20px circle, label count with a colored dot.
- A date range chip on a second line.
- Divider then a footer band with a green "Joined" chip for joined projects or a bordered "Join" button for others.

### D. Project issues, list layout

Files. `docs-organize-and-view-work-work-items-list-layout.webp`, `docs-organize-and-view-work-work-item-filter-chips.webp`, `docs-organize-and-view-work-display-options-menu.webp`.

Toolbar row 47px CSS high. Left: project icon, project name, chevron, "Work items" with a count badge in pale blue `#ebf8ff` and blue text. Right: a segmented control of five layout icons, then Filters, Display, Analytics, Add work item, and More. Active layout icon gets a `#eaebec` tile.

Group header row 49px CSS high, `#f9f9f9` band. Left: dotted state icon, state name, count. Right: plus button.

Each row 49px CSS high with a 1px bottom border `#eaebec`. Columns in order: ID 12px mono, title 14px weight 500, then property chips: State, Priority, date range, assignee avatar, module, cycle, label, `+N` overflow, More. Chips are 24px high, 6px radius, 1px `#d5d7d9`, 12px text. State chips show a small dotted ring icon in the state color. Priority chips show a small bar-chart icon in the priority color. Labels show a 6px colored dot.

Filter chips appear in a second toolbar row when active. Each chip follows "Property is any of Value" phrasing. Clear all and Save as sit at the right.

Display dropdown is a 204px to 400px popup with a "Display Properties" chip list, Group by, Order by, and two checkboxes.

### E. Project issues, board layout

Files. `video-poster.png`, `video-chapters-work.jpg`, `site-screenshot-kanban-hero-2a25eeae.webp`.

Board fills the content area below the same toolbar. Columns sit side by side with 12px to 16px gaps. Each column is about 280px to 300px wide in a 1440px content area. Column header is 28px high: state icon, name, count, then More and plus at right. Header sits on the canvas with no card around it.

Cards are white, radius 8px, 1px border `#eaebec`, shadow raised-100, padding about 12px, and stacked with 8px to 12px vertical gaps. Card contents, top to bottom:

- Work item type glyph and ID in 11px to 12px secondary text.
- Title in 14px weight 450, two lines max.
- A wrap row of chips: state, priority, date range, cycle, module, labels. Each chip 20px to 24px high, radius 6px, border 1px `#d5d7d9`.
- Footer row with attachment count, link count, label count, each with a 14px icon and 11px number.
- A "+ New work item" ghost row at the bottom of each column.

The right AI assistant panel, when open, is about 360px wide with a left border and its own header. It pushes the board narrower.

### F. Issue detail panel

Files. `video-chapters-agents.jpg`, `docs-create-work-items-work-item-peek.webp`, `site-screenshot-ai-work-item-grid-999bb0f2.webp`.

Two modes:

- Peek. A wide floating card overlays the list. In the docs shot it spans x≈40 to x≈2120 at 2x, about 1040px CSS wide, and 260px CSS high. Radius 12px, shadow overlay-200, 1px border. Top-left controls: expand, close, and a side-peek toggle. Top-right: vote arrows, subscriber avatars, Unsubscribe, activity, link, full view, More. Body: ID 12px secondary, title 24px weight 500, then a property row separated by thin vertical rules: State, Priority, assignees, start date, due date. Description below in 14px.
- Full view. Same properties move to a right sidebar about 360px wide with a left border. The main column holds the title at 24px to 28px, description, an Activity heading with Add log and sort controls, then a vertical timeline of comments. Each comment is a white card with radius 8px and 1px border. The timeline has a 1px vertical line with 20px circular icons.

Property rows use a 16px icon at left, a 12px to 14px label in secondary text, and the value at right. Rows have 16px vertical padding and 1px dividers.

### G. Settings

Files. `video-chapters-types-and-workflows.jpg`, `docs-create-project-project-general-settings.webp`, `docs-create-project-project-states-settings.webp`, `docs-workspace-general-settings.webp`, `video-chapters-integrations.jpg`.

Settings uses a left settings sidebar inside the main content, about 220px wide, with "Project settings" or "Workspace settings" and a back arrow at top. Sections are listed with 14px text and 16px icons. Active section gets a pale blue `#ebf8ff` tile with a 1px `#006399` border and radius 6px.

Project General page: a 600px to 700px wide form centered in the remaining area. Cover image with a 1px border, radius 8px, an overlapping icon tile and a "Change cover" button at bottom right. Then labeled fields: Project name, Description textarea, Project ID, Network select, Timezone select. Update project button is disabled until a change. A subtle "Created on" date sits at bottom right.

States page groups states under Backlog, Unstarted, Started, Completed, Cancelled with a plus button per group.

Integrations modal: a centered white dialog about 560px wide, radius 12px, shadow overlay-200. Title 24px, subtitle 14px secondary. A "Build your own" primary button at top right. Each integration is a bordered row, radius 8px, with a 32px app icon, name, description, and a "Configure →" link at right.

### H. Work graph

File. `site-screenshot-workgraph-grid-c48e1906.webp`.

Toolbar has a Graph/Table segmented control at top right. Canvas is white with faint curved connectors between cards. Cards are 200px to 240px wide, radius 8px, 1px border, shadow raised-100. Each card has a small type chip such as "Initiative" or "Project", a progress ring at top right, a title with an icon, then a divider and a row of small status chips and an assignee avatar.

## 4. Named components and states

### Buttons

Measured. Height 32px for toolbar and auth buttons, radius 6px, font Inter 14px weight 500, padding 0 12px.

- Primary: background #006399, white text. Hover #005685. Active #003c5c. Disabled uses a neutral pale fill and muted text.
- Secondary: white or transparent background, 1px #d5d7d9 border, primary text. Hover #f9f9f9.
- Ghost/transparent: no border, text secondary. Hover `#e4e6e7` at 5% alpha.
- Inverse: background #0f0f10, white text. Used in marketing.
- Icon button: 28px square, radius 6px, 16px icon in tertiary color.

### Inputs and selects

- Height 32px md or 36px lg. Border 1px #d5d7d9, radius 6px, background #ffffff.
- Placeholder #5d6265. Focus border #006399 with a 2px ring. Disabled background #eaebec.
- Selects add a chevron at right and keep the same frame.
- Textareas use the same frame with 8px to 12px vertical padding and 1.54 line height.

### Issue state badge

A 24px chip with a 12px dotted-ring or circular icon in the state color, then a 12px label. State group colors are in the table above. Active states use stronger color; backlog and unstarted use grey tones.

### Priority icon

A 12px to 14px bar-chart glyph with three ascending bars. Color comes from the priority table. Urgent uses a red rounded-square icon with an exclamation glyph. None uses a grey dash or dot.

### Avatar

A 20px circle for list chips, 24px for cards, 28px to 32px for headers. Solid brand colors with 1 or 2 white initials. Overlapping avatar stacks use a 2px white ring and negative 6px margin. Measured colors include purple, magenta, orange, green, and blue.

### Dropdown and popover

Radius 8px, 1px border #eaebec, shadow overlay-200, white surface. Width clamps between 204px and 400px. Row height 32px, 8px horizontal padding, 6px radius on hover. Section labels 11px to 12px uppercase or tertiary. Keyboard focus uses a 2px brand ring.

### Modal

Centered, radius 12px or 16px, white, shadow overlay-200. Backdrop rgba(22,24,28,.30). Header 24px title. Footer right-aligned with secondary then primary buttons. Work item creation modal is about 880px wide at CSS scale, with a title input, a large description box, a property chip row, and a footer with a Create more toggle and Discard/Save buttons.

### Chips

Height 24px, radius 6px, 1px border #d5d7d9, white or pale surface, 12px text, optional 14px leading icon, horizontal padding 8px to 10px. Label chips use the pale palette table.

### Tabs and segmented controls

A pale #eaebec track with 4px to 6px radius. Active tab gets a white tile with shadow raised-200. Text 12px to 13px weight 500. Used for layouts, Summary/Assigned/Created/Subscribed/Activity, and Graph/Table.

## 5. Screenshot index

All files are in `/Users/hackshaw/Documents/Dev/plane-reference/`.

Marketing and auth:

- `01-marketing-home.png` — plane.so home, full page.
- `02-demo-landing.png` — demo.plane.so sign-in, 1280x577.
- `03-app-signin.png` — app.plane.so sign-in.
- `04-app-signup.png` — app.plane.so sign-up.

Demo video chapter frames, 1280x720:

- `video-poster.png` — board with AI panel, 1760x990.
- `video-chapters-introduction.jpg` — board.
- `video-chapters-work.jpg` — board with quick-add.
- `video-chapters-types-and-workflows.jpg` — project settings, General.
- `video-chapters-wiki.jpg` — Wiki Home with stickies.
- `video-chapters-plane-ai.jpg` — AI chat.
- `video-chapters-agents.jpg` — issue detail with activity.
- `video-chapters-initiatives-and-dashboards.jpg` — board.
- `video-chapters-integrations.jpg` — integrations modal over workspace settings.
- `video-chapters-moving-to-plane.jpg` — import modal over table view.
- `video-chapters-recap.jpg` — initiative detail with properties.

Product screenshots:

- `site-screenshot-kanban-hero-2a25eeae.webp` — board with AI assistant.
- `site-screenshot-workgraph-grid-c48e1906.webp` — work graph.
- `site-screenshot-intake-grid-0136c873.webp` — intake list and detail.
- `site-screenshot-ai-work-item-grid-999bb0f2.webp` — full work item detail.
- `site-screenshot-analytics-tabs-392d36ea.webp`
- `site-screenshot-cycles-tabs-2c1a779a.webp`
- `site-screenshot-worklogs-tabs-33348878.webp`
- `site-screenshot-ai-work-item-grid-e13a12fe.webp`
- `site-screenshot-intake-grid-1-0fd35a48.webp`
- `site-project-management-command-k-new-49f7dbee.webp`
- `site-build-project-management.png`, `site-connect-project-management.png`, `site-multiply-project-management-1.png`, `site-ai-project-management.png`

Documentation screenshots:

- `docs-workspace-switcher-menu.webp`, `docs-create-workspace-form.webp`, `docs-workspace-home.webp`, `docs-workspace-general-settings.webp`
- `docs-create-project-browse-all-projects.webp`, `docs-create-project-create-project-dialog.webp`, `docs-create-project-project-general-settings.webp`, `docs-create-project-project-members-settings.webp`, `docs-create-project-project-states-settings.webp`, `docs-create-project-project-labels-settings.webp`
- `docs-create-work-items-create-work-item-dialog.webp`, `docs-create-work-items-work-item-peek.webp`
- `docs-organize-and-view-work-work-items-list-layout.webp`, `docs-organize-and-view-work-work-item-filter-chips.webp`, `docs-organize-and-view-work-display-options-menu.webp`, `docs-organize-and-view-work-save-view-dialog.webp`, `docs-organize-and-view-work-your-work-summary.webp`

## 6. Build order

1. Token layer with the light palette, type scale, radii, and shadows above.
2. App shell with top bar, icon rail, resizable sidebar, and content area.
3. Board layout with cards and chips. This is the most recognizable screen.
4. List layout with grouped rows and the same chip system.
5. Issue detail peek and full view.
6. Settings and modals.
7. Auth screens in the dark palette.
