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
