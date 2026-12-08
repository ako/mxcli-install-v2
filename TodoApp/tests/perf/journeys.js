// Performance journeys for `mxcli report performance` (see tests/perf/README.md).
//
// Signs in once, then runs the todo flow RUNS times. Run 0 is the warm-up and is not
// counted by the report. Each step is timed from the action until its last /xas/ request
// has answered and nothing new has started for 600 ms, and is appended to
// $MXCLI_JOURNEY_LOG as one JSON line:
//   {"journey":"Todo list","step":"1 open the list","run":2,"start":"…","end":"…","browserMs":812}
//
// Env: APP_URL, PERF_USER, PERF_PASSWORD, MXCLI_JOURNEY_LOG, RUNS (default 6), PERF_DATABASE.

const { chromium } = require('playwright');
const fs = require('fs');

const APP = (process.env.APP_URL || 'http://127.0.0.1:8080').replace(/\/$/, '');
const USER = process.env.PERF_USER || 'MxAdmin';
const PASSWORD = process.env.PERF_PASSWORD;
const LOG = process.env.MXCLI_JOURNEY_LOG;
const RUNS = Number(process.env.RUNS || 6);
const JOURNEY = 'Todo list';
if (!PASSWORD || !LOG) { console.error('Set PERF_PASSWORD and MXCLI_JOURNEY_LOG (tests/perf/run.sh does this).'); process.exit(2); }

const write = rec => fs.appendFileSync(LOG, JSON.stringify(rec) + '\n');

// Track the app's own requests so a step ends when the client has gone quiet.
function quietTracker(page) {
  let inflight = 0;
  let last = Date.now();
  const isXas = r => r.url().includes('/xas/');
  page.on('request', r => { if (isXas(r)) { inflight++; last = Date.now(); } });
  const done = r => { if (isXas(r)) { inflight = Math.max(0, inflight - 1); last = Date.now(); } };
  page.on('requestfinished', done);
  page.on('requestfailed', done);
  return async function waitQuiet(timeoutMs = 30000) {
    const t0 = Date.now();
    await page.waitForTimeout(50);
    while (Date.now() - t0 < timeoutMs) {
      if (inflight === 0 && Date.now() - last >= 600) return last;
      await page.waitForTimeout(25);
    }
    throw new Error('the app never went quiet');
  };
}

async function step(page, waitQuiet, run, name, action) {
  const start = new Date();
  await action();
  const lastXas = await waitQuiet();
  const end = new Date(Math.max(lastXas, start.getTime()));
  const browserMs = end - start;
  write({ journey: JOURNEY, step: name, run, start: start.toISOString(), end: end.toISOString(), browserMs });
  console.log(`  run ${run}  ${name.padEnd(28)} ${browserMs} ms`);
}

(async () => {
  write({ meta: true, database: process.env.PERF_DATABASE || 'unspecified', notes: (process.env.PERF_NOTES || '').split('|').filter(Boolean) });
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const waitQuiet = quietTracker(page);
  const list = page.locator('.mx-name-lvTask');
  const firstRow = () => list.locator('li').first();
  const dialog = page.locator('.modal-dialog');
  try {
    await page.goto(`${APP}/login.html`, { waitUntil: 'networkidle' });
    await page.fill('#usernameInput', USER);
    await page.fill('#passwordInput', PASSWORD);
    await page.click('#loginButton');
    await page.waitForSelector('.mx-name-lvTask');
    await waitQuiet();

    for (let run = 0; run < RUNS; run++) {
      const tag = `perf-${Date.now().toString(36)}-${run}`;
      await step(page, waitQuiet, run, '1 open the list', async () => {
        await page.goto(`${APP}/p/tasks`);
        await list.locator('li').first().waitFor();
      });
      await step(page, waitQuiet, run, '2 open the new-task popup', async () => {
        await page.click('.mx-name-btnNew');
        await dialog.locator('.mx-name-txtTitle input').waitFor();
      });
      await step(page, waitQuiet, run, '3 save the new task', async () => {
        await dialog.locator('.mx-name-txtTitle input').fill(`New ${tag}`);
        await dialog.locator('.mx-name-txtTitle input').press('Tab');
        await dialog.locator('.mx-name-btnSave').click();
        await dialog.waitFor({ state: 'detached' });
      });
      await step(page, waitQuiet, run, '4 mark the first task done', async () => {
        await firstRow().locator('.mx-name-btnToggle').click();
      });
      await step(page, waitQuiet, run, '5 edit the first task', async () => {
        await firstRow().locator('.mx-name-btnEdit').click();
        const title = dialog.locator('.mx-name-txtTitle input');
        await title.fill(`Edited ${tag}`);
        await title.press('Tab');
        await dialog.locator('.mx-name-btnSave').click();
        await dialog.waitFor({ state: 'detached' });
      });
      await step(page, waitQuiet, run, '6 delete the first task', async () => {
        await firstRow().locator('.mx-name-btnDelete').click();
      });
    }
  } finally {
    await page.evaluate(() => window.mx && mx.logout && mx.logout()).catch(() => {});
    await page.waitForTimeout(500);
    await browser.close();
  }
})().catch(e => { console.error(e.message); process.exit(1); });
