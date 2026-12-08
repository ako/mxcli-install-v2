# Performance run

Measures the todo journeys at production volume and writes
`docs/reports/performance.{json,html}`. Protocol: the `report-performance` skill.

1. **Back up** the app database (`todoapp`):
   ```bash
   su postgres -c "pg_dump -Fc todoapp" > before-seed.dump
   ```
2. **Instrument Postgres** (write down what you change, and undo it in step 6):
   ```sql
   ALTER SYSTEM SET shared_preload_libraries = pg_stat_statements, auto_explain;
   -- restart Postgres, then (the auto_explain settings exist only once it is loaded):
   ALTER SYSTEM SET auto_explain.log_format = 'json';
   ALTER SYSTEM SET auto_explain.log_analyze = on;
   ALTER SYSTEM SET auto_explain.log_buffers = on;
   ALTER SYSTEM SET auto_explain.log_min_duration = '20ms';
   SELECT pg_reload_conf();
   ```
3. **Seed** about 1 million tasks, dated around today. The measured user is MxAdmin; look up
   its id with `select id from "system$user" where name = 'MxAdmin'`:
   ```bash
   su postgres -c "psql -d todoapp -v owner=<id> -f -" < tests/perf/seed.sql
   ```
4. **Start the app with tracing**:
   ```bash
   ./mxcli run --local --detach --trace-otlp http://127.0.0.1:4318 -p TodoApp.mpr
   ```
5. **Measure**: `tests/perf/run.sh` restarts the app, sets a temporary MxAdmin password,
   runs `journeys.js` (6 runs, run 0 is the warm-up), and renders the report.
   Pass `--plans` only the Postgres log lines from the measurement, or the seed's own
   INSERT shows up among the plans. Then re-render with the verdicts:
   `./mxcli report performance --from docs/reports/performance.json
   --annotations docs/reports/performance-annotations.yaml -o docs/reports/performance.html`
6. **Restore**: stop the app, `pg_restore --clean --if-exists -d todoapp < before-seed.dump`,
   `DROP EXTENSION pg_stat_statements`, `ALTER SYSTEM RESET` each setting from step 2, and
   restart Postgres.

For a before/after comparison, measure the committed model and the change on the same
seed, and pass the first report as `--baseline`.
