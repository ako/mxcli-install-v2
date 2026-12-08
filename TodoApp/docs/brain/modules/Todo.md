# Todo

<!-- mxcli-brain -->

Decisions anchored to the Todo module. Loaded when Todo is in play,
not otherwise.

## Task validates in both places: entity rules guarantee data quality (TaskNumber unique + required as the business key, Title required), and VAL_Task repeats the user-facing checks for fast, friendly feedback on Save. Uniqueness can only be enforced reliably by the entity rule. See ako/mxcli#2931.

Anchors: `@Todo.Task` · id `3409cc` · 2026-12-08

Accepts lint `CONV015` on `@Todo.Task`: entity rules are kept on purpose for data quality, next to VAL_Task (ako/mxcli#2931)

## The todo list shows only the signed-in user's own tasks: Task access is limited to System.owner = current user for both roles, so the list view rendering only those rows is intended.

Anchors: `@Todo.Task_Overview` · id `2f5bd4` · 2026-12-08

Accepts lint `SEC010` on `@Todo.Task_Overview`: each user sees only their own tasks by design
