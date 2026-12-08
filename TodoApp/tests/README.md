# Tests

Run both before and after any change that could break behaviour, such as a Mendix upgrade.

## Microflow tests: `todo.test.mdl`

Logic of the Todo module, in a fresh test database. Each test is rolled back.

```bash
./mxcli test tests/ -p TodoApp.mpr --local
```

Covers the SUB_ microflows, VAL_Task, and the entity rule on Title. Outside a page
the runtime raises validation feedback as an error, so the VAL_Task tests for an
empty or blank title assert the message with `@throws`. For a title that was never set
the runtime does not raise it, so that test asserts `$IsValid = false` instead. The
unset and `''` cases are tested separately because the new string behaviour treats
`empty` and `''` differently on the client.

On Mendix 9.24 the default runner did not compile against Java 11 and needed
`--legacy-runner` (ako/mxcli#2934). Since the 10.24 upgrade (Java 21) it is not needed.

## Browser test: `e2e/todo.e2e.js`

The whole flow as a user sees it, through two accounts: the administrator, and a new
user it creates on the Accounts page. It checks sign-in, the title check (an untouched
field, and a title typed and cleared again), create, mark done,
edit, delete, the `/p/tasks` URL, and that users only see their own tasks.

```bash
./mxcli run --local --detach -p TodoApp.mpr
tests/e2e/run.sh
```

`run.sh` clears the runtime's sessions (the unlicensed local runtime allows 6),
sets a random MxAdmin password through the local admin API, and runs the test
with Node and Playwright. Every run creates one extra account and task, with a
unique suffix, in the local database.
