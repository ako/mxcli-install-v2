# Tests

Run both before and after any change that could break behaviour, such as a Mendix upgrade.

## Microflow tests: `todo.test.mdl`

Logic of the Todo module, in a fresh test database. Each test is rolled back.

```bash
./mxcli test tests/ -p TodoApp.mpr --local --legacy-runner
```

On Mendix 9.24 `--legacy-runner` is needed: the default runner's Java helper
uses Java 16+ syntax and does not compile against the project's Java 11. Drop the
flag once the project is on a Java version that compiles it. The legacy runner
runs the suite at startup, where a validation message or an expected error stops
the whole run (ako/mxcli#2934), so the title check and the entity rule are covered by the browser
test instead.

## Browser test: `e2e/todo.e2e.js`

The whole flow as a user sees it, through two accounts: the administrator, and a new
user it creates on the Accounts page. It checks sign-in, the title check, create, mark done,
edit, delete, the `/p/tasks` URL, and that users only see their own tasks.

```bash
./mxcli run --local --detach -p TodoApp.mpr
tests/e2e/run.sh
```

`run.sh` clears the runtime's sessions (the unlicensed local runtime allows 6),
sets a random MxAdmin password through the local admin API, and runs the test
with Node and Playwright. Every run creates one extra account and task, with a
unique suffix, in the local database.
