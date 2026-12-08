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
