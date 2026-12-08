# Findings

Surprises met while building this app, and how each was verified.

- **Data Grid 2 pages crash `mx check` on 9.24** (NullReferenceException in
  `WidgetValue.IsDefault`), even with one column. Verified by checking copies with
  and without the grid. The todo list uses a list view instead. ako/mxcli#2928.
- **mxbuild 9 needs libgdiplus and JDK 17** on Linux; without libgdiplus `mx check`
  dies with a DllNotFoundException. ako/mxcli#2929.
- **Page URLs need a leading slash on 9.x** (CE0560), and mxcli's MDL122 refuses the
  slash, so `mdlsource/todo.mdl` is applied with `exec --no-check`. Verified with
  `mx check`: 0 errors with `/tasks`. ako/mxcli#2932, ako/mxcli#1163.
- **CONV015 and ARCH003 contradict each other**: the business key ARCH003 asks for
  is made of validation rules, which CONV015 flags. Accepted in the project brain;
  ako/mxcli#2931.
- **`grant` adds to an entity's access rule instead of replacing it**: lowering rights
  needs `revoke` first. Verified with `list access on Todo.Task`.
- **`mxcli test --local` cannot compile its Java helper on Java 11**: the generated
  `RegisterTestEndpoint.java` uses static members in an anonymous class (Java 16+).
  `--legacy-runner` works, but stops the whole run at the first validation feedback
  or expected error. ako/mxcli#2934.
- **The unlicensed local runtime allows 6 sessions.** Browser scripts that don't sign
  out fail on the sixth run with a generic error; the runtime log says "Maximum number
  of sessions exceeded". `mxcli run clear-sessions` frees them; the e2e test signs out.
- **With demo users off, admins need a way to add users**: added an Accounts menu
  item (Administration.Account_Overview, shown to administrators only).

## Upgrade to Mendix 10.24.29

- **`mx convert --in-place` takes the project directory**, not the .mpr. The result
  was verified by comparing `_MetaData`'s version and schema hash with a fresh 10.24 project.
- **10.24 refuses Java 11** (CE2513): the runtime is set to Java 21 in
  `mdlsource/project-settings.mdl`.
- **The converter removed the leading slash from the page URL** (10.x forbids it,
  CE0899). `todo.mdl` now says `tasks` and passes a plain `check`, without `--no-check`.
- **`marketplace diff` cannot build a baseline for the 9.x-era packages on 10.24**:
  Administration 3.0.0, Atlas 3.x and WebActions 2.7.0 were built with Studio Pro
  8.6/9.0, and `mx module-import` 10.24 refuses them. This project never changed those
  modules, so they were updated with `--no-baseline`. ako/mxcli#2937.
- **Atlas_Core 3.22 brought its own module roles.** Without them, the layouts' account
  widget fails mx check with CE2729 on `Atlas_Core.DS_Account_CurrentUser`. They are granted in
  `mdlsource/user-roles.mdl`.
- **The default test runner works on Java 21**, and the VAL_Task and entity-rule tests
  are back in `todo.test.mdl`.
- Remaining mx check warnings all come from Marketplace modules: page templates
  (CE0635), Administration 4.x's optional granular roles (CW0029), and Atlas menu items
  without an action (CW0055).

## Upgrade to Mendix 11.17.0

- **Ran `marketplace diff` on every module before converting**, while the project was still
  on 10.24, so the baselines could be built. The only finding was Atlas_Core's
  `FeedbackWidget` snippet. Its "edit" is the Sprintr feedback widget that FeedbackModule 5.0
  replaced and `fix widgets` refreshed, not a hand edit. It was saved with `--save-edits`
  and replaced with `--force`. Atlas_Web_Content's page templates cannot be compared, so
  that update also needs `--force`.
- **Conversion verified by schema hash**: `{SHA256}nocVe9UKnzKzM1HE85kXlvJT1XjAm26MNDShJ9aXLN8=`,
  the same as a blank project from `mx create-project` 11.17.0. A converted copy was checked
  first.
- **Modules**: Atlas_Core 4.7.1, Atlas_Web_Content 4.4.0, NanoflowCommons 8.0.1
  (5.2.1 is incompatible with 11.17, CE4271); the rest were already current.
- **11.17 deprecates Java below 25 and the Dojo client**: the app now runs on Java 25
  and the React client (`mdlsource/project-settings.mdl`). With the React client
  available, Strict mode is on (lint SEC005).
- **The old string behaviour is still on** (deprecation CW0700). The flag is
  `EnableNewStringBehavior` in `Forms$WebUIProjectSettingsPart`, and mxcli's
  `alter settings` cannot set it yet.
- **The first `run --local` after the conversion failed** with "The database has to be
  updated": the runtime ran 7 sync commands, saw that a sync was still needed, and shut down.
  Starting it a second time worked.
- **React client and the browser test**: the empty Combo box's input is 0px wide in the
  React client, so the test clicks its container. CE0582 (static image not supported) is in
  an Atlas_Web_Content page template, which is never rendered.
- Gates: mx check 0 errors (the remaining warnings come from Marketplace modules, plus
  CW0700), lint clean, report 100/100, microflow tests 10/10, browser test 11/11.
