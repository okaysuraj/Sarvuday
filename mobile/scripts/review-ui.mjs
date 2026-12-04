import assert from 'node:assert/strict';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { coverage, root } from './audit-ui.mjs';
import { mockApi } from './ui-fixtures.mjs';

const base = process.env.UI_REVIEW_URL || 'http://localhost:8081';
const output = resolve(root, 'test-results/ui');
const interactionsOnly = process.argv.includes('--interactions-only');
const reportName = interactionsOnly ? 'interactions.json' : 'report.json';
mkdirSync(output, { recursive: true });
const localChrome = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync);
const executablePath = process.env.UI_BROWSER_PATH || localChrome;
const browser = await chromium.launch({
  headless: true,
  ...(executablePath ? { executablePath } : {}),
});
const report = {
  routes: [],
  interactions: [],
  limitations: [
    'Browser API responses and WebSockets are mocked.',
    'Native video, Stripe payment sheets, device keyboard behavior, back gestures, and physical frame pacing require device validation.',
  ],
};
let activePage;

async function settle(page) {
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  await page.waitForLoadState('networkidle');
}
async function navigate(page, href) {
  await page.evaluate((target) => {
    history.pushState(null, '', target);
    dispatchEvent(new PopStateEvent('popstate'));
  }, href);
  await settle(page);
}
const visible = (locator) => locator.filter({ visible: true }).last();
const button = (page, name) => page.getByRole('button', { name, exact: true });
const heading = (page, name) => page.getByRole('heading', { name, exact: true });
const scroll = (page) => visible(page.getByTestId('page-scroll'));
async function checkLayout(page, label) {
  const result = await page.evaluate(() => {
    const overflow = document.documentElement.scrollWidth > innerWidth + 1;
    const clipped = [
      ...document.querySelectorAll(
        'input, textarea, [role="button"], [role="checkbox"], [role="radio"], h1',
      ),
    ]
      .filter((node) => {
        if (!node.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
        const rect = node.getBoundingClientRect();
        if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight)
          return false;
        if (rect.left >= -1 && rect.right <= innerWidth + 1) return false;
        for (let parent = node.parentElement; parent; parent = parent.parentElement) {
          const style = getComputedStyle(parent);
          if (/auto|scroll/.test(style.overflowX) && parent.scrollWidth > parent.clientWidth + 1)
            return false;
        }
        return true;
      })
      .map((node) => (node.getAttribute('aria-label') || node.textContent || '').slice(0, 80));
    return { overflow, clipped };
  });
  assert.equal(result.overflow, false, label + ': horizontal page overflow');
  assert.deepEqual(result.clipped, [], label + ': controls clip horizontally');
}
async function screenshot(page, name) {
  await page.screenshot({ path: resolve(output, name + '.png') });
}
async function session(role) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  activePage = page;
  page.setDefaultTimeout(12000);
  const errors = [],
    warnings = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'warning' && /No route named/.test(message.text()))
      warnings.push(message.text());
  });
  const api = await mockApi(page, role === 'anonymous' ? 'patient' : role);
  await page.goto(base, { waitUntil: 'networkidle', timeout: 120000 });
  if (role !== 'anonymous') {
    await button(page, 'I already have an account').click();
    await page
      .getByRole('textbox', { name: 'Email address', exact: true })
      .fill('review@example.com');
    await page.getByLabel('Password', { exact: true }).fill('Review-password-123');
    await button(page, 'Sign in').click();
    await heading(
      page,
      role === 'admin'
        ? 'Platform overview'
        : role === 'therapist'
          ? 'Your practice'
          : /Good (morning|afternoon|evening)/,
    ).waitFor();
    await settle(page);
  }
  return { context, page, api, errors, warnings };
}

function target(route) {
  if (route === '+not-found') return '/missing-ui-review-page';
  if (route === 'index' || route === '(tabs)/index') return '/';
  let path =
    '/' +
    route.replace(
      '[id]',
      route.startsWith('admin/')
        ? 'therapist-1'
        : route.startsWith('counsellor/')
          ? 'patient-1'
          : route.startsWith('exercises/')
            ? 'exercise-1'
            : route.startsWith('chat/group/')
              ? 'group-1'
              : route.startsWith('chat/')
                ? 'room-1'
                : 'session-1',
    );
  if (route === 'patient/book_appointment') path += '?counsellorId=therapist-1';
  if (route === 'patient/therapist_reviews') path += '?counsellorId=therapist-1';
  if (route === 'finance/checkout') path += '?counsellorId=therapist-1&slotId=slot-1';
  if (route === 'tracking/emotion-wheel') path += '?moodIndex=3';
  return path;
}
function roleFor(route) {
  if (route.startsWith('(auth)/') || route.startsWith('auth/')) return 'anonymous';
  if (route.startsWith('admin/')) return 'admin';
  if (route.startsWith('counsellor/') || route === 'finance/revenue-dashboard') return 'therapist';
  return 'patient';
}

try {
  for (const role of interactionsOnly
    ? []
    : ['anonymous', 'patient', 'therapist', 'admin']) {
    const { context, page, api, errors, warnings } = await session(role);
    const routes = coverage.filter((item) => roleFor(item.route) === role);
    for (let index = 0; index < routes.length; index++) {
      const entry = routes[index];
      await navigate(page, target(entry.route));
      const titles = await page.getByRole('heading').allTextContents();
      assert.ok(
        titles.some((title) => title.trim()),
        entry.route + ': no visible page title',
      );
      assert.deepEqual(errors, [], entry.route + ': runtime errors');
      assert.deepEqual(warnings, [], entry.route + ': invalid navigation registration');
      await checkLayout(page, entry.route);
      await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
      await page.setViewportSize({ width: 320, height: 740 });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '20px';
      });
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      );
      await checkLayout(page, entry.route + ' narrow, dark and larger text');
      const viewport = scroll(page);
      if (await viewport.count()) {
        await viewport.evaluate((node) => {
          node.scrollTop = node.scrollHeight;
        });
        await checkLayout(page, entry.route + ' at end of scroll');
      }
      report.routes.push({ route: entry.route, role, titles, passed: true });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '';
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
      if (index % 12 === 0)
        console.log('Reviewed ' + role + ': ' + (index + 1) + '/' + routes.length + ' routes');
    }
    await navigate(page, role === 'anonymous' ? '/welcome' : '/');
    await screenshot(page, role + '-overview');
    assert.deepEqual(api.unknown, [], role + ': unmocked external request');
    await context.close();
  }

  const { context, page, api, errors } = await session('patient');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await navigate(page, '/');
  const checkIn = button(page, 'Take a moment for yourself');
  const box = await checkIn.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForFunction(
    (node) => Number(getComputedStyle(node).opacity) < 1,
    await checkIn.elementHandle(),
    { timeout: 2000 },
  );
  await page.mouse.move(2, 2);
  await page.mouse.up();
  await scroll(page).evaluate((node) => {
    node.scrollTop = node.scrollHeight;
  });
  await page.getByRole('tab', { name: 'Today', exact: true }).click();
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-testid="page-scroll"]')]
      .filter((node) => node.checkVisibility())
      .every((node) => node.scrollTop < 2),
  );
  report.interactions.push('Immediate press response and repeated-tab scroll-to-top');

  await page.getByRole('radio', { name: 'Good', exact: true }).click();
  await button(page, 'Continue your check-in').click();
  await page.getByRole('radio', { name: 'Good', checked: true, exact: true }).waitFor();
  await button(page, 'Continue').click();
  for (const name of ['Content', 'Peaceful', 'Grateful'])
    await page.getByRole('checkbox', { name, exact: true }).click();
  assert.equal(
    await page.getByRole('checkbox', { name: 'Anxious', exact: true }).isDisabled(),
    true,
  );
  api.fail = '/user/tracking/mood';
  await button(page, 'Save check-in').click();
  await page.getByRole('alert').filter({ hasText: 'Temporarily unavailable' }).waitFor();
  api.fail = null;
  await button(page, 'Save check-in').click();
  await page.getByText('Your mood is saved', { exact: true }).waitFor();
  report.interactions.push('Mood preselection, emotion limit, save failure and retry');

  await navigate(page, '/patient/assessments');
  for (let index = 1; index <= 3; index++) {
    await page.getByRole('radio', { name: 'Example answer one', exact: true }).click();
    await button(page, index === 3 ? 'Save assessment' : 'Next question').click();
  }
  await page.getByText('Example saved result', { exact: true }).waitFor();
  assert.equal(
    api.saves.find((item) => item.pathname.includes('/assessments/score/')).body.responses.length,
    3,
  );
  report.interactions.push('Assessment question progression, selection, and score submission');

  await navigate(page, '/intake');
  await page.getByRole('checkbox', { name: 'Anxiety', exact: true }).click();
  await page.getByRole('radio', { name: 'No', exact: true }).click();
  await button(page, 'Save and continue').click();
  await page.getByText('Your changes are saved', { exact: true }).waitFor();
  assert.match(api.profile.mental_health_history, /anxiety/);
  report.interactions.push('Care intake saves supported profile fields');

  await navigate(page, '/therapy/cbt');
  for (const [index, label] of [
    'The situation',
    'The thought',
    'The feeling',
    'Another perspective',
  ].entries()) {
    await page
      .getByRole('textbox', { name: label, exact: true })
      .fill('A reflection for step ' + (index + 1));
    await button(page, index === 3 ? 'Save reflection to journal' : 'Continue').click();
  }
  await page.getByText('Your thought reflection is saved', { exact: true }).waitFor();
  report.interactions.push('Thought reflection retains steps and saves a journal entry');

  await navigate(page, '/tracking/goals');
  await page.getByRole('textbox', { name: 'Goal', exact: true }).fill('A review goal');
  await button(page, 'Create goal').click();
  await page.getByText('A review goal', { exact: true }).waitFor();
  await navigate(page, '/tracking/sleep');
  await page.getByRole('textbox', { name: 'Hours slept', exact: true }).fill('7.5');
  await button(page, 'Save sleep record').click();
  await page.getByText('7.5 hours', { exact: true }).waitFor();
  report.interactions.push('Goal creation and sleep recording');

  await navigate(page, '/medication');
  await button(page, 'Record a medication').click();
  await page
    .getByRole('textbox', { name: 'Medication name', exact: true })
    .fill('Review medication');
  await button(page, 'Save medication').click();
  await page.getByText('Review medication', { exact: true }).waitFor();
  await page.getByRole('checkbox', { name: 'Review medication', exact: true }).click();
  await page
    .getByRole('checkbox', { name: 'Review medication', checked: true, exact: true })
    .waitFor();
  report.interactions.push('Medication creation and saved taken state');

  await navigate(page, '/community');
  assert.equal(await page.getByText('Sensitive story fixture', { exact: true }).count(), 0);
  await button(page, 'Read this story').click();
  await page.getByText('Sensitive story fixture', { exact: true }).waitFor();
  await navigate(page, '/community/create');
  await page
    .getByRole('textbox', { name: 'Your community post', exact: true })
    .fill('A story for the review.');
  await button(page, 'Share with the community').click();
  await page.getByText('Thank you for being here.', { exact: true }).waitFor();
  report.interactions.push('Content warning consent and community posting');

  await navigate(page, '/chat/room-1');
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('A review message');
  await button(page, 'Send message').click();
  await page.getByText('A review message', { exact: true }).waitFor();
  report.interactions.push('Conversation loading and message submission');

  await navigate(page, '/patient/therapist_reviews?counsellorId=therapist-1');
  await page.getByRole('radio').first().click();
  await page.getByRole('radio', { name: '5 stars', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Your review', exact: true })
    .fill('A review from the browser check.');
  await button(page, 'Submit review').click();
  await page.getByText('Your review was saved.', { exact: true }).waitFor();
  report.interactions.push('Eligible appointment selection and five-star review submission');

  await navigate(page, '/profile/edit');
  await page.getByRole('textbox', { name: 'Contact name', exact: true }).fill('Chosen contact');
  api.fail = '/dashboard/profile';
  await button(page, 'Save changes').click();
  await page.getByRole('alert').filter({ hasText: 'Temporarily unavailable' }).waitFor();
  assert.equal(
    await page.getByRole('textbox', { name: 'Contact name', exact: true }).inputValue(),
    'Chosen contact',
  );
  api.fail = null;
  await button(page, 'Save changes').click();
  await page.getByText('Your profile is updated', { exact: true }).waitFor();
  assert.equal(api.profile.emergency_contact_name, 'Chosen contact');
  report.interactions.push('Emergency contact editing, draft preservation, and save retry');

  await navigate(page, '/patient/book_appointment?counsellorId=therapist-1');
  assert.equal(await button(page, 'Review your session').isDisabled(), true);
  await page
    .getByRole('radiogroup', { name: 'Available appointment times', exact: true })
    .getByRole('radio')
    .first()
    .click();
  await button(page, 'Review your session').click();
  await heading(page, 'Checkout').waitFor();
  report.interactions.push('Booking slot selection and platform checkout handoff');

  await navigate(page, '/library');
  await page.getByRole('textbox', { name: 'Find a tool', exact: true }).fill('Sleep & rest');
  await button(page, 'Sleep & rest').click();
  await heading(page, 'Sleep tracking').waitFor();
  report.interactions.push('Searchable feature catalog navigation');

  api.longList = true;
  await navigate(page, '/therapists');
  const list = visible(page.getByTestId('page-list'));
  const lastTherapist = page.getByText('Therapist 99', { exact: true });
  let reachedLastTherapist = false;
  for (let attempt = 0; attempt < 150; attempt++) {
    if (await lastTherapist.count()) {
      reachedLastTherapist = await lastTherapist
        .evaluate((node) => {
          const rect = node.getBoundingClientRect();
          return rect.top >= 0 && rect.bottom <= innerHeight;
        }, undefined, { timeout: 500 })
        .catch(() => false);
      if (reachedLastTherapist) break;
    }
    await list.evaluate((node) => {
      node.scrollTop += node.clientHeight * 0.7;
    });
    // Allow the virtualized list's next render batch to measure variable-height rows.
    await page.waitForTimeout(60);
  }
  assert.ok(reachedLastTherapist, 'The final directory row scrolls into the viewport');
  report.interactions.push('Virtualized 100-record directory scroll');
  api.longList = false;

  for (const media of [
    { colorScheme: 'light', reducedMotion: 'no-preference', contrast: 'no-preference' },
    { colorScheme: 'dark', reducedMotion: 'reduce', contrast: 'more' },
  ]) {
    await page.emulateMedia(media);
    for (const [width, height] of [
      [320, 740],
      [390, 844],
      [430, 932],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      await navigate(page, '/');
      await checkLayout(page, media.colorScheme + ' ' + width);
      await navigate(page, '/patient/preferences_setup');
      await button(page, 'Save and continue').scrollIntoViewIfNeeded();
      await checkLayout(page, 'care form ' + width + 'x' + height);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await navigate(page, '/');
    await screenshot(page, 'today-' + media.colorScheme);
    await navigate(page, '/library');
    await screenshot(page, 'tools-' + media.colorScheme);
  }
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '24px';
  });
  await navigate(page, '/patient/preferences_setup');
  await checkLayout(page, 'larger text');
  await screenshot(page, 'care-larger-text');
  report.interactions.push(
    'Light/dark, reduced motion, high contrast, 320–844px layouts, landscape forms, larger text',
  );
  assert.deepEqual(errors, [], 'Browser runtime errors');
  assert.deepEqual(api.unknown, [], 'Unmocked external requests');
  await context.close();
  const admin = await session('admin');
  await navigate(admin.page, '/admin/therapist_verification/therapist-1');
  await button(admin.page, 'Approve counsellor').click();
  await admin.page.getByText('Approved', { exact: true }).waitFor();
  await navigate(admin.page, '/admin/moderation');
  await button(admin.page, 'Approve').click();
  await admin.page.getByText('No open moderation incidents.', { exact: true }).waitFor();
  assert.deepEqual(admin.errors, [], 'Admin runtime errors');
  assert.deepEqual(admin.api.unknown, [], 'Admin unmocked requests');
  await admin.context.close();
  report.interactions.push('Therapist approval and moderation completion refresh');
  if (!interactionsOnly) assert.equal(report.routes.length, coverage.length);
  writeFileSync(resolve(output, reportName), JSON.stringify(report, null, 2));
  console.log(
    'UI review passed: ' +
      report.routes.length +
      ' routes; ' +
      report.interactions.length +
      ' interaction checks. Report: test-results/ui/' + reportName,
  );
} catch (error) {
  if (activePage && !activePage.isClosed()) await screenshot(activePage, 'failure').catch(() => {});
  writeFileSync(
    resolve(output, reportName),
    JSON.stringify({ ...report, failure: String(error) }, null, 2),
  );
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
}
