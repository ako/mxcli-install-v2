-- Production-shaped volume for the performance run (tests/perf/README.md).
-- Run with: psql -d todoapp -v owner=<System.User id of the measured user> -f seed.sql
--
-- 2,000 other owners x 500 tasks = 1,000,000 rows the measured user must never see,
-- plus 2,000 tasks of the measured user. Dates are relative to now(), so "due soon"
-- and "overdue" mean today what they would in production. About 30% are done.
--
-- Ids follow the runtime's formula: entity short id << 48 | sequence << 7 | low bits.
-- Sequences start at 10,000,000, far above anything the runtime has handed out, and
-- the entity's object_sequence and the TaskNumber sequence are moved past them at the end.
-- The other owners are synthetic user ids (Administration.Account's short id) with
-- no user row: only the owner column is read by the access rule.

\set ON_ERROR_STOP on
BEGIN;

CREATE TEMP TABLE seed_ids AS
SELECT short_id AS task_sid,
       (SELECT short_id FROM "mendixsystem$entityidentifier" ei
          JOIN "mendixsystem$entity" e ON e.id = ei.id WHERE e.entity_name = 'Administration.Account') AS user_sid,
       (SELECT last_value FROM "todo$task_tasknumber_mxseq") AS tn
FROM "mendixsystem$entityidentifier" ei JOIN "mendixsystem$entity" e ON e.id = ei.id
WHERE e.entity_name = 'Todo.Task';

-- Other users' tasks.
INSERT INTO "todo$task" (id, title, notes, duedate, priority, isdone, tasknumber, "system$owner")
SELECT (s.task_sid::bigint << 48) | ((10000000 + g)::bigint << 7) | (g % 127),
       'Task ' || g || ' of owner ' || (g % 2000),
       CASE WHEN g % 3 = 0 THEN 'Some notes about this task, written by its owner.' END,
       CASE WHEN g % 5 = 0 THEN NULL ELSE now() + ((g % 360) - 180) * interval '1 day' END,
       (ARRAY['Low','Medium','High'])[1 + g % 3],
       g % 10 < 3,
       s.tn + g,
       (s.user_sid::bigint << 48) | ((100000 + g % 2000)::bigint << 7) | 1
FROM seed_ids s, generate_series(1, 1000000) g;

-- The measured user's tasks.
INSERT INTO "todo$task" (id, title, notes, duedate, priority, isdone, tasknumber, "system$owner")
SELECT (s.task_sid::bigint << 48) | ((11000000 + g)::bigint << 7) | (g % 127),
       'My task ' || g,
       CASE WHEN g % 4 = 0 THEN 'Notes for my task.' END,
       CASE WHEN g % 5 = 0 THEN NULL ELSE now() + ((g % 120) - 60) * interval '1 day' END,
       (ARRAY['Low','Medium','High'])[1 + g % 3],
       g % 10 < 3,
       s.tn + 1000000 + g,
       :owner
FROM seed_ids s, generate_series(1, 2000) g;

-- Move the runtime's counters past the seeded range.
UPDATE "mendixsystem$entityidentifier" ei SET object_sequence = 11010000
FROM "mendixsystem$entity" e WHERE e.id = ei.id AND e.entity_name = 'Todo.Task';
SELECT setval('"todo$task_tasknumber_mxseq"', (SELECT max(tasknumber) FROM "todo$task"));

COMMIT;
ANALYZE "todo$task";
SELECT count(*) AS tasks, count(*) FILTER (WHERE "system$owner" = :owner) AS measured_users_tasks,
       count(*) FILTER (WHERE "system$owner" = :owner AND NOT isdone AND duedate < now()) AS overdue_open
FROM "todo$task";
