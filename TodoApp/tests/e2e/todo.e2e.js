// End-to-end test of the todo list in a browser (Playwright).
//
// Run against an app started with `./mxcli run --local --detach -p TodoApp.mpr`:
//   tests/e2e/run.sh            (sets a temporary MxAdmin password, then runs this file)
// or directly:
//   APP_URL=http://127.0.0.1:8080 ADMIN_PASSWORD=... node tests/e2e/todo.e2e.js
//
// It creates a fresh user with the User role through the Accounts page, then checks:
// sign-in, the title check, create, mark done (sorts to the bottom), edit, delete,
// the /p/tasks URL, and that a user does not see another user's tasks.
// Everything it creates carries a unique suffix, so it can run against a database
// that already holds data. Exit code 0 = all checks passed.

const { chromium } = require('playwright');
const assert = require('assert');

const APP = (process.env.APP_URL || 'http://127.0.0.1:8080').replace(/\/$/, '');
const ADMIN_USER = process.env.ADMIN_USER || 'MxAdmin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) { console.error('Set ADMIN_PASSWORD (tests/e2e/run.sh does this for a local run).'); process.exit(2); }

const S = Date.now().toString(36);
const USER = `e2e_${S}`;
const USER_PASSWORD = `E2e-${S}-Pass1`;  // meets the policy: 12+ chars, digit, mixed case
const ADMIN_TASK = `Admin task ${S}`;
const TASK_A = `Book flights ${S}`;
const TASK_B = `Renew passport ${S}`;

// The local runtime is unlicensed and allows only 6 sessions at a time, so every
// page this test signs in with is signed out again at the end (see signOutAll).
const pages = [];
let passed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log(`  PASS  ${name}`); }
  catch (e) { console.log(`  FAIL  ${name}\n        ${e.message.split('\n').slice(0, process.env.E2E_VERBOSE ? 12 : 1).join('\n        ')}`); throw e; }
}

async function signIn(browser, user, password) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  page.on('pageerror', e => console.log(`        page error: ${e.message}`));
  pages.push(page);
  await page.goto(`${APP}/login.html`, { waitUntil: 'networkidle' });
  await page.fill('#usernameInput', user);
  await page.fill('#passwordInput', password);
  await page.click('#loginButton');
  try {
    await page.waitForSelector('text=My todo list', { timeout: 30000 });
  } catch (e) {
    const shown = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200);
    throw new Error(`${user} did not reach the todo list; the page shows: ${shown}`);
  }
  return page;
}

async function signOutAll() {
  for (const page of pages) {
    await page.evaluate(() => window.mx && mx.logout && mx.logout()).catch(() => {});
  }
}

const list = page => page.locator('.mx-name-lvTask');
const row = (page, title) => list(page).locator('li').filter({ hasText: title });
const rowTitles = async page => list(page).locator('.mx-name-txtTitle').allInnerTexts();

async function waitForRows(page, pred) {
  for (let i = 0; i < 40; i++) { if (pred(await rowTitles(page))) return; await page.waitForTimeout(250); }
  throw new Error(`list never reached the expected state: ${JSON.stringify(await rowTitles(page))}`);
}

async function newTask(page, title) {
  await page.click('.mx-name-btnNew');
  const dlg = page.locator('.modal-dialog');
  await dlg.locator('.mx-name-txtTitle input').fill(title);
  await dlg.locator('.mx-name-txtTitle input').press('Tab');
  await dlg.locator('.mx-name-btnSave').click();
  await dlg.waitFor({ state: 'detached' });
  await waitForRows(page, t => t.includes(title));
}

(async () => {
  const browser = await chromium.launch();
  let failed = false;
  try {
    console.log(`Todo e2e against ${APP} (run ${S})`);
    const admin = await signIn(browser, ADMIN_USER, ADMIN_PASSWORD);

    await step('administrator can create a user with the User role (Accounts page)', async () => {
      await admin.click('.mx-navbar-item:has-text("Accounts"), a:has-text("Accounts")');
      await admin.click('button:has-text("New local user")');
      const dlg = admin.locator('.modal-dialog', { has: admin.locator('.mx-name-textBox9') });
      await dlg.waitFor();
      // Administration 4.x picks roles with a multi-select Combo box.
      const roles = dlg.locator('.mx-name-comboBox1');
      await roles.locator('.widget-combobox-input-container').click(); // the empty input is 0px wide in the React client
      const option = roles.locator('.widget-combobox-item').filter({ hasText: /^User$/ });
      await option.click();
      await roles.locator('.widget-combobox-item[aria-selected="true"]').filter({ hasText: /^User$/ }).waitFor({ timeout: 5000 });
      await roles.locator('label.control-label').click(); // closes the menu; Escape would close the popup
      assert.strictEqual((await roles.locator('.widget-combobox-placeholder-text').innerText()).trim(), 'User', 'the User role was not selected');
      await dlg.locator('.mx-name-textBox6 input').fill(`E2E ${S}`);
      await dlg.locator('.mx-name-textBox9 input').fill(USER);
      await dlg.locator('.mx-name-textBox5 input').fill(USER_PASSWORD);
      await dlg.locator('.mx-name-textBox7 input').fill(USER_PASSWORD);
      await dlg.locator('.mx-name-microflowButton1').click();
      await dlg.waitFor({ state: 'detached', timeout: 15000 }).catch(async () => {
        const msgs = await admin.locator('.modal-dialog .alert, .mx-dialog-body, .modal-dialog .mx-validation-message').allInnerTexts();
        throw new Error(`the new account was not saved: ${msgs.join(' / ').replace(/\s+/g, ' ')}`);
      });
      await admin.waitForSelector(`text=${USER}`, { timeout: 15000 });
    });

    await step('administrator can add a task of their own', async () => {
      await admin.click('.mx-navbar-item:has-text("Todo list"), a:has-text("Todo list")');
      await admin.waitForSelector('.mx-name-lvTask');
      await newTask(admin, ADMIN_TASK);
    });

    let user;
    await step('the new user can sign in and lands on the todo list', async () => {
      user = await signIn(browser, USER, USER_PASSWORD);
    });

    await step('a user does not see another user\'s tasks', async () => {
      await user.waitForTimeout(500);
      assert.ok(!(await rowTitles(user)).includes(ADMIN_TASK), 'the administrator\'s task is visible to the new user');
    });

    await step('Save with an empty title shows "Please enter a title." and keeps the popup open', async () => {
      await user.click('.mx-name-btnNew');
      const dlg = user.locator('.modal-dialog');
      await dlg.locator('.mx-name-btnSave').click();
      await dlg.locator('text=Please enter a title.').waitFor({ timeout: 10000 });
      assert.strictEqual(await dlg.count(), 1);
      await dlg.locator('.mx-name-btnCancel').click();
      await dlg.waitFor({ state: 'detached' });
    });

    await step('Save after typing a title and clearing it again is refused', async () => {
      await user.click('.mx-name-btnNew');
      const dlg = user.locator('.modal-dialog');
      const input = dlg.locator('.mx-name-txtTitle input');
      await input.fill('x'); await input.press('Tab');
      await input.fill(''); await input.press('Tab');
      await dlg.locator('.mx-name-btnSave').click();
      await dlg.locator('text=Please enter a title.').waitFor({ timeout: 10000 });
      assert.strictEqual(await dlg.count(), 1);
      await dlg.locator('.mx-name-btnCancel').click();
      await dlg.waitFor({ state: 'detached' });
    });

    await step('a new task is saved and shown as open with Medium priority', async () => {
      await newTask(user, TASK_A);
      await newTask(user, TASK_B);
      const text = await row(user, TASK_A).innerText();
      assert.match(text, /Priority: Medium/); assert.match(text, /Done: No/);
    });

    await step('Done / Undo marks a task done and moves it below open tasks', async () => {
      await row(user, TASK_A).locator('.mx-name-btnToggle').click();
      await waitForRows(user, t => t.indexOf(TASK_A) > t.indexOf(TASK_B));
      assert.match(await row(user, TASK_A).innerText(), /Done: Yes/);
    });

    await step('Edit changes the title', async () => {
      await row(user, TASK_B).locator('.mx-name-btnEdit').click();
      const dlg = user.locator('.modal-dialog');
      await dlg.locator('.mx-name-txtTitle input').fill(`${TASK_B} (urgent)`);
      await dlg.locator('.mx-name-txtTitle input').press('Tab');
      await dlg.locator('.mx-name-btnSave').click();
      await dlg.waitFor({ state: 'detached' });
      await waitForRows(user, t => t.includes(`${TASK_B} (urgent)`));
    });

    await step('Delete removes the task', async () => {
      await row(user, TASK_A).locator('.mx-name-btnDelete').click();
      await waitForRows(user, t => !t.includes(TASK_A));
    });

    await step('the list page opens at /p/tasks', async () => {
      await user.goto(`${APP}/p/tasks`, { waitUntil: 'networkidle' });
      await user.waitForSelector('.mx-name-lvTask', { timeout: 30000 });
      await waitForRows(user, t => t.includes(`${TASK_B} (urgent)`));
    });

    await step('the administrator still sees only their own task', async () => {
      await admin.reload({ waitUntil: 'networkidle' });
      await admin.waitForSelector('.mx-name-lvTask');
      await waitForRows(admin, t => t.includes(ADMIN_TASK));
      assert.ok(!(await rowTitles(admin)).includes(`${TASK_B} (urgent)`), 'the user\'s task is visible to the administrator');
    });
  } catch (e) {
    failed = true;
    if (!/^(AssertionError|.*list never)/.test(e.name + e.message)) console.log(`        ${e.message.split('\n')[0]}`);
  } finally {
    await signOutAll();
    await browser.close();
  }
  console.log(failed ? `FAILED after ${passed} passing checks` : `All ${passed} checks passed.`);
  process.exit(failed ? 1 : 0);
})();
