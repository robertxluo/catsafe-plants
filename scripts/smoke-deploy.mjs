import { chromium } from 'playwright';

function parseBaseUrl(args) {
  const fromFlag = args.find((arg) => arg.startsWith('--base-url='))?.slice('--base-url='.length);
  if (fromFlag) return fromFlag;

  const flagIndex = args.findIndex((arg) => arg === '--base-url');
  if (flagIndex >= 0) {
    return args[flagIndex + 1];
  }

  return process.env.SMOKE_BASE_URL;
}

function normalizeBaseUrl(input) {
  if (!input) return null;

  try {
    const value = new URL(input);
    if (value.protocol !== 'http:' && value.protocol !== 'https:') {
      return null;
    }
    value.hash = '';
    value.search = '';
    if (value.pathname.endsWith('/')) {
      value.pathname = value.pathname.slice(0, -1);
    }
    return value.toString();
  } catch {
    return null;
  }
}

function assertCondition(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function printStep(message) {
  console.log(`\n[smoke] ${message}`);
}

function summarizeErrorEntry(entry) {
  if (entry.type === 'http') return 'HTTP ' + entry.message;
  if (entry.type === 'pageerror') {
    return `pageerror: ${entry.message}`;
  }
  return `console.error: ${entry.message}`;
}

function buildUrl(baseUrl, path) {
  return new URL(path, `${baseUrl}/`).toString();
}

async function expectVisible(locator, description) {
  try {
    await locator.first().waitFor({ state: 'visible', timeout: 45000 });
  } catch {
    throw new Error(`Expected ${description} to be visible.`);
  }
}

async function checkRenderedDirectory(page, baseUrl) {
  const response = await page.goto(buildUrl(baseUrl, '/plants'), { waitUntil: 'domcontentloaded' });
  assertCondition(response?.ok(), 'Directory request failed.');
  assertCondition(new URL(response.url()).origin === new URL(baseUrl).origin, 'Directory switched hosts.');
  // Read the response before a client retry can hide a failed server fetch.
  const html = await response.text();
  assertCondition(/<button\b[^>]*aria-label="Open details for /.test(html), 'No server-rendered plant cards.');
}

async function checkImage(locator, description) {
  const image = locator.first();
  await expectVisible(image, description);
  await image.scrollIntoViewIfNeeded();
  await image.evaluate(element => element.decode());
}

async function checkUrgentHelp(page) {
  const trigger = page.getByRole('button', { name: 'Urgent help', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expectVisible(dialog.getByText(/contact your veterinarian/i), 'urgent guidance');
  const resource = dialog.getByRole('link', { name: 'ASPCA Poison Control' });
  assertCondition(
    (await resource.getAttribute('href')) === 'https://www.aspca.org/pet-care/aspca-poison-control',
    'Missing official poison control resource.'
  );
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assertCondition(await trigger.evaluate((button) => button === document.activeElement), 'Help lost focus on close.');
}

async function findHomeQueryWithResults(page, searchInput) {
  // Wait for the catalog to hydrate before clicking the server-rendered field.
  await expectVisible(page.locator('main button:has(img)'), 'populated home catalog');
  await searchInput.click();
  await expectVisible(page.getByText('Quick suggestions'), 'home quick suggestions');
  const suggestion = page.getByRole('option').filter({ hasNotText: /evidence incomplete/i }).first();
  await expectVisible(suggestion, 'plant suggestion with evidence');
  return (await suggestion.innerText()).split('\n')[0].trim();
}

async function checkSuggestedSearch(page, input, query, correction, result) {
  await input.fill(query);
  const suggestion = page.getByRole('button', { name: `Search for “${correction}”` });
  await expectVisible(suggestion, 'suggested search');
  const originalUrl = page.url();
  await input.press('Enter');
  assertCondition(await suggestion.isVisible() && (await input.inputValue()) === query, 'Enter accepted a guess.');
  await suggestion.click();
  await expectVisible(result, 'results for the confirmed spelling');
  await input.press('Enter');
  assertCondition(
    (await input.inputValue()) === correction && new URL(page.url()).pathname === new URL(originalUrl).pathname,
    'A suggested search opened a profile without a plant selection.'
  );
}

async function checkHiddenSelection(page, input) {
  const options = page.getByRole('option');
  await checkSuggestedSearch(page, input, 'plants', 'plant', options.first());
  await input.press('ArrowDown');
  assertCondition(await input.getAttribute('aria-activedescendant'), 'ArrowDown did not highlight a plant.');
  await options.last().scrollIntoViewIfNeeded();
  await input.press('Enter');
  assertCondition((await input.inputValue()) === 'plant', 'Enter opened a hidden plant.');
  assertCondition(!(await input.getAttribute('aria-activedescendant')), 'A hidden plant stayed selected.');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  assertCondition((await input.inputValue()) === 'plant', 'Search opened a hidden plant.');
}

async function checkEquivalentEdit(page, input) {
  const result = page.getByRole('option').filter({ hasText: /monstera deliciosa/i });
  await checkSuggestedSearch(page, input, 'monstera delicosa', 'monstera deliciosa', result);
  await input.press('End');
  await input.press('Space');
  await expectVisible(result, 'corrected result after a trailing space');
  await input.press('Enter');
  assertCondition((await input.inputValue()) === 'monstera deliciosa ', 'A space bypassed confirmation.');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  assertCondition(await result.isVisible(), 'Search opened the corrected plant without a selection.');
  await input.press('ArrowDown');
  await input.press('Enter');
  await page.waitForURL('**/plants/swiss-cheese-plant**', { timeout: 10000 });
}

async function openHomeSearchResult(page, searchInput, query) {
  await searchInput.fill(query);
  const result = page.getByRole('option').filter({ has: page.getByText(query, { exact: true }) }).first();
  await expectVisible(result, 'matching plant suggestion');
  await result.getByRole('button').click();
  await page.waitForURL(/\/plants\/[^/?#]+/, { timeout: 10000 });
  await expectVisible(page.locator('main h1'), 'plant profile heading');
}

async function run() {
  const baseUrlRaw = parseBaseUrl(process.argv.slice(2));
  const baseUrl = normalizeBaseUrl(baseUrlRaw);

  assertCondition(
    Boolean(baseUrl),
    'Missing or invalid --base-url. Example: npm run smoke:deploy -- --base-url=https://catscout.app/'
  );

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  if (process.argv.includes('--local-fixtures')) {
    const { fixtureCatalog } = await import('./catalog-fixture.mjs');
    await fixtureCatalog(page, baseUrl);
    printStep('Using local catalog fixtures');
  }
  const runtimeErrors = [];
  page.on('response', response => {
    if (response.status() < 400) return;
    const url = new URL(response.url());
    if (url.origin !== new URL(baseUrl).origin) return;
    const ray = response.headers()['cf-ray'];
    runtimeErrors.push({
      type: 'http',
      message: [response.status(), response.request().resourceType(), url.pathname, ray].filter(Boolean).join(' '),
    });
  });

  page.on('pageerror', (error) => {
    runtimeErrors.push({ type: 'pageerror', message: error.message });
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      runtimeErrors.push({ type: 'console', message: msg.text() });
    }
  });

  try {
    printStep(`Navigating to home: ${baseUrl}`);
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    assertCondition(new URL(page.url()).origin === new URL(baseUrl).origin, 'Home switched hosts.');
    await checkImage(page.locator('img[src*="cat-landing"]'), 'home hero image');
    await expectVisible(page.getByRole('heading', { name: /is this plant safe for your cat/i }), 'home hero heading');

    const searchInput = page.getByRole('combobox', { name: /search plants by name/i });
    await expectVisible(searchInput, 'home search input');

    printStep('Checking urgent help before search and during a miss');
    await page.waitForLoadState('load');
    // HTML can arrive before the client has attached button handlers.
    await expectVisible(page.locator('main button:has(img)'), 'hydrated home catalog');
    await checkUrgentHelp(page);
    const searchableQuery = await findHomeQueryWithResults(page, searchInput);
    await searchInput.fill('zzzxqvnotplant987');
    await expectVisible(page.getByText(/no plants found/i), 'home empty-state message');

    printStep('Checking urgent help with empty results');
    await checkUrgentHelp(page);
    assertCondition((await searchInput.inputValue()) === 'zzzxqvnotplant987', 'Help changed the search.');
    await expectVisible(page.getByText(/no plants found/i), 'preserved search results');

    printStep('Checking confirmation after scrolling or editing a suggested search');
    await checkHiddenSelection(page, searchInput);
    await checkEquivalentEdit(page, searchInput);
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await findHomeQueryWithResults(page, searchInput);

    printStep('Checking home happy-path detail navigation');
    await openHomeSearchResult(page, searchInput, searchableQuery);
    console.log(`[smoke] Opened detail from query "${searchableQuery}".`);
    await expectVisible(page.getByText(/^Evidence$/i), 'detail evidence section');
    await checkImage(page.locator('[aria-label$="image carousel"] img'), 'profile photo');
    await expectVisible(page.getByRole('link', { name: /open source/i }), 'detail source link');

    await page.getByRole('link', { name: 'View evidence' }).click();
    await page.locator('#evidence:focus').waitFor({ timeout: 5000 });
    await expectVisible(page.locator('#evidence').getByText('How Cat Scout works'), 'methodology');
    await expectVisible(page.locator('#evidence').getByText(/Sources checked/), 'review date');
    await page.getByRole('button', { name: 'Report a correction' }).click();
    await expectVisible(page.getByRole('link', { name: 'Open email draft' }), 'manual draft');
    await page.getByRole('button', { name: 'Cancel' }).click();
    const shop = page.getByRole('link', { name: /on Amazon/i });
    assertCondition(await shop.evaluate((link) =>
      Boolean(document.querySelector('#evidence')?.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING)
    ), 'Shopping preceded evidence.');

    printStep('Checking directory filter and toxic-detail alternatives');
    await checkRenderedDirectory(page, baseUrl);
    // The inert snapshot is replaced during hydration. Decode the interactive card's image.
    const cards = page.getByRole('button', { name: /^Open details for / });
    await checkImage(cards.first().locator('img'), 'directory photo');
    await page.waitForSelector('h1:has-text("Plant Directory")', { timeout: 45000 });
    const directorySearch = page.getByRole('searchbox', { name: 'Search plant directory' });
    await checkSuggestedSearch(page, directorySearch, 'lilies', 'lily',
      page.getByRole('status').filter({ hasText: /matching "lily"/i }));
    await page.getByRole('button', { name: 'Safe only', exact: true }).click();
    await page.getByRole('button', { name: 'Show all matches' }).click();
    await page.waitForURL('**/plants?q=lily');
    assertCondition((await directorySearch.inputValue()) === 'lily', 'Clearing filters lost the search.');
    await directorySearch.fill('');
    await page.getByRole('button', { name: /^toxic only$/i }).click();
    await page.waitForURL(/[?&]safety=toxic_only(&|$)/);
    const firstToxicResult = page.getByRole('button', { name: /^Open details for .+, ((mildly|highly) toxic|toxic to cats)$/i }).first();
    await expectVisible(firstToxicResult, 'toxic directory result');
    await firstToxicResult.click();
    await expectVisible(page.getByRole('heading', { name: /safe alternatives/i }), 'safe alternatives section');

    printStep('Checking directory pagination');
    await page.goto(buildUrl(baseUrl, '/plants'), { waitUntil: 'load' });
    const paginationFooter = page.getByRole('navigation', { name: /pagination footer/i });
    await expectVisible(paginationFooter, 'footer pagination controls');
    const nextButton = paginationFooter.getByRole('button', { name: /^next$/i });
    assertCondition(await nextButton.isEnabled(), 'Expected pagination Next button to be enabled.');
    await nextButton.click();
    await page.waitForURL(/[\?&]page=2\b/, { timeout: 10000 });
    await expectVisible(page.getByText(/page 2 of/i), 'page 2 indicator');

    assertCondition(
      runtimeErrors.length === 0,
      `Detected runtime errors:\n${runtimeErrors.map((entry) => `- ${summarizeErrorEntry(entry)}`).join('\n')}`
    );

    printStep('Smoke deploy checks passed.');
  } catch (error) {
    for (const entry of runtimeErrors) console.error(summarizeErrorEntry(entry));
    throw error;
  } finally {
    await context.close();
    await browser.close();
  }
}

run().catch((error) => {
  console.error(`\n[smoke] FAIL: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
