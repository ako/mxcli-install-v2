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
  `alter settings` cannot set it yet. ako/mxcli#2942, since fixed by ako/mxcli#2949
  (`alter settings webui ( EnableNewStringBehavior: true )`, after the nightly used here).
- **What the upgrade skill lacked** (Marketplace order, script drift, forced settings, MPR v1,
  tests as the gate) is proposed as an addition in ako/mxcli#2970.
- **The first `run --local` after the conversion failed** with "The database has to be
  updated": the runtime ran 7 sync commands, saw that a sync was still needed, and shut down.
  Starting it a second time worked. Already fixed upstream (ako/mxcli#2706), after the
  nightly used here was built.
- **React client and the browser test**: the empty Combo box's input is 0px wide in the
  React client, so the test clicks its container. CE0582 (static image not supported) is in
  an Atlas_Web_Content page template, which is never rendered.
- Gates: mx check 0 errors (the remaining warnings come from Marketplace modules, plus
  CW0700), lint clean, report 100/100, microflow tests 10/10, browser test 11/11.

## UI report fixes (contrast, spacing, headings, URLs)

- **Atlas 4 buttons ignore the theme's status colours**: `--btn-success-bg` and
  `--btn-danger-bg` come from Atlas's own `--brand-*-600` scale, which the mxcli theme's
  Atlas map does not set. White on those shades measured 2.72:1 and 4.13:1. `theme/web/main.scss`
  now points the buttons at `--mxt-success` and `--mxt-danger`. Verified in the browser:
  rgb(31,122,77) and rgb(180,35,24), and the UI report finds no contrast issue on the
  Todo page in either mode.
- **The touching buttons were a phone-width problem**: at 390 px the 4/12 column wraps the
  buttons onto stacked lines. Both row columns are now full width on phones, and the
  buttons carry `spacing-outer-right`.
- **Headings**: the page title is h1 and each task title h2 (before: h2, then h4).
- **URLs for the Administration pages** (`/p/accounts`, `/p/admin/sessions`,
  `/p/admin/runtime-instances`, `/p/admin/scheduled-events`), in
  `mdlsource/marketplace-overrides.mdl`. Re-apply that script after updating Administration.
  The UI report now measures 5 pages instead of 1. The FeedbackModule pages are popups, and
  the remaining pages need an object, so those cannot have URLs.
- **Measuring more pages raised the readiness risk count (3 → 18)**: nearly all of the new
  findings are in the Administration module's own pages (Data Grid filters, contrast,
  reflow). The one left on the Todo page is focus visibility on the navbar's language selector.

## Performance at production volume

- **Measured on 1,002,024 tasks** (tests/perf/): every step's median is under 100 ms of server
  time and 15 ms of database time. Opening the list is the slowest step, at 91 ms server
  time and 10 queries. The list query uses the owner index Mendix creates for `System.owner`
  (`idx_todo$task_system$owner`), then sorts the user's rows in memory: 1 ms for 2,015 rows.
  Report: docs/reports/performance.html.
- **`auto_explain` settings cannot be set before the module is loaded**: `ALTER SYSTEM SET
  auto_explain.*` fails until `shared_preload_libraries` includes it and Postgres has restarted. ako/mxcli#2941.
- **Give `--plans` only the measurement's log lines.** Otherwise the seed's own 6-second INSERT
  is listed as the slowest plan (ako/mxcli#2939). When no journey statement reaches the threshold, the page
  says "no Postgres log given" although one was given (ako/mxcli#2940).

## The same upgrade with Mendix CLI v2 (mendix 0.0.6-beta)

Tried on scratch copies of the 9.24 and 10.24 versions from git. The project in this repo
was not changed.

- **One-step conversion**: `mendix convert -p --to 11.17` took the 9.24 project straight to
  11.17 in 8 s, running the 10.x and 11.x conversion stages, with a dry run, a backup and a
  conversion log. The 10.24 project converted the same way. Official `mx check` 11.17
  accepts both.
- **Its schema hash differs from Mendix's own tools'**: v2 writes
  `{SHA256}it82zwGFeH2mKcRIvREsMZdSl225aNbaUJK0O/oWbuY=` (a blank v2 project carries the same
  hash), while mxbuild 11.17.0 writes `{SHA256}nocVe9…`. mxcli's upgrade skill compares exactly
  this hash, so it would read a v2-converted project as not converted
  ([ako/mxcli#2945](https://github.com/ako/mxcli/issues/2945)).
- **Settings mxcli cannot write**: `(set-setting! 'enableNewStringBehavior #t)` and
  `'javaMajorVersion "25"` (Scheme). With the new string behaviour on, all 10 microflow tests
  and 11 browser checks still pass. v2 has no setting for the React client: its skill leaves
  that move to Studio Pro.
- **Marketplace modules**: v2 cannot download (mxcli fetched the .mpk files). `module-import`
  refuses an MPR v1 project with "Save once to convert this project to 11.17.0 (MPR v2)" even
  though it is already 11.17, so the copy had to go to MPR v2 first. The three-way `update` then
  refused the 9.0-era modules ("package ID … does not match"), so they were replaced, like
  mxcli's `--no-baseline`.
- **Widgets**: the project-wide `update-widgets` skips Marketplace modules. `(update-widgets!
  'Module)` per module fixed 21 CE0463, but not the 7 in Atlas_Web_Content's **page templates**.
  v2's own check does not report those, so it said "No errors found", but MxBuild refused to
  build, and `mendix run-app` stopped with those 7 errors.
- **Hybrid result**: after `mxcli fix widgets` on v2's output (the project stays MPR v2), official
  mx check gives 0 errors, the microflow tests pass 10/10 and the browser test 11/11.
- **No v2 equivalent** of mxcli's test runner, browser-test setup, lint, reports, or MDL scripts
  for the model. v2 edits through Scheme instead.

## Is the new string behaviour safe to enable? (CW0700)

Compared on two copies of the project, identical except for `EnableNewStringBehavior`
(set with Mendix CLI v2, since mxcli cannot, ako/mxcli#2942). The real project is unchanged.

- **What changes**: `empty` and `''` stop being equal on the client (nanoflows, page
  expressions). Microflows already treat them separately.
- **Tests added first**: a microflow test for a title that was never set and one that commits
  `''`, and a browser step that types a title and clears it again. Before, every title test
  used `''` or spaces.
- **Result**: identical both ways. 12/12 microflow tests and 12/12 browser checks with the
  setting off and on. The "on" copy's built model carries the flag, and official `mx check -d`
  reports no deprecations for it (CW0700 for "off").
- **Client logic**: Todo has no nanoflows. Of the 16 in Marketplace modules, only two compare a
  string with `empty` (FeedbackModule, on what a JavaScript action returns). Both actions return
  a value or a sentinel such as `'uploadCancelled'`, never `''`.
- **Data**: no stored title is `''` or blank (0 of 24 locally).
- **Verdict**: safe for this app. It can be switched on once mxcli can write the setting, or in
  Studio Pro.
- **Surprises along the way**:
  - `mendix run-scheme` writes nothing without `(save!)`, although it prints the change and
    "resolved CW0700".
  - Pending validation feedback on a title that was never set is not raised as an error in a
    microflow test, but on `''` it is. The test asserts the return value instead.
  - mxcli's E016 hint (`trim(empty)` is `''`) is right; a probe test confirmed it.

