import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('../../frontend/node_modules/playwright');
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:8000';
const SCREENSHOT_DIR = path.resolve(process.cwd(), 'docs/qa/screenshots');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

async function run() {
  const cachedShell = path.join(
    process.env.HOME || '',
    'Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'
  );
  const browser = await chromium.launch({
    headless: true,
    ...(fs.existsSync(cachedShell) ? { executablePath: cachedShell } : {}),
  });
  const consoleErrors = [];
  const pageErrors = [];
  let allowExpectedAuth400 = false;

  try {
    // 1. Desktop (1440x900) Full Showcase End-to-End Journey
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (allowExpectedAuth400 && text.includes('status of 400')) return;
        consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Verify Login Page (/login), ALMANAK branding, mascot portrait & 3 fonts
    assert.ok(page.url().includes('/login'), `Expected redirect to /login, got ${page.url()}`);
    const loginHeading = await page.getByRole('heading', { name: 'ALMANAK' }).innerText();
    assert.equal(loginHeading.trim(), 'ALMANAK');

    const mascotLoaded = await page
      .locator('img[alt*="ALMANAK Archival Mascot"]')
      .evaluate((img) => img.complete && img.naturalWidth > 0);
    assert.equal(mascotLoaded, true, 'Login mascot image must load with naturalWidth > 0');

    const loadedFonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...new Set([...document.fonts].map((f) => f.family.replace(/['"]/g, '')))];
    });
    assert.ok(loadedFonts.includes('Mango Grotesque'), `Expected Mango Grotesque in ${loadedFonts}`);
    assert.ok(loadedFonts.includes('Creme Espana'), `Expected Creme Espana in ${loadedFonts}`);
    assert.ok(loadedFonts.includes('Space Grotesk'), `Expected Space Grotesk in ${loadedFonts}`);
    assert.ok(!loadedFonts.includes('Newsreader'), 'Legacy Newsreader font must not be loaded');
    assert.ok(!loadedFonts.includes('IBM Plex Mono'), 'Legacy IBM Plex Mono font must not be loaded');

    const loginOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(loginOverflow, false, 'Login page should have zero horizontal overflow');

    await page.getByRole('tab', { name: /02 · Forensic Clarity/i }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'login-desktop.png'), fullPage: false });

    // Negative login check
    allowExpectedAuth400 = true;
    await page.getByLabel('Username', { exact: true }).fill('curator');
    await page.locator('#login-password').fill('wrong-pass');
    await page.getByRole('button', { name: /Enter ALMANAK Archive/i }).click();
    await page.waitForTimeout(300);
    allowExpectedAuth400 = false;
    const loginErr = await page.getByRole('alert').innerText();
    assert.ok(loginErr.toLowerCase().includes('invalid'), `Expected invalid credentials alert, got ${loginErr}`);

    // Sign in as Demo Curator -> redirect to /workspace
    await page.getByRole('button', { name: /Fill Demo Credentials/i }).click();
    await page.getByRole('button', { name: /Enter ALMANAK Archive/i }).click();
    await page.waitForTimeout(1500);
    assert.ok(page.url().includes('/workspace'), `Expected redirect to /workspace, got ${page.url()}`);

    // Reset showcase data for deterministic repeated runs
    await page.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await page.waitForTimeout(600);
    const drawerText = await page.locator('aside').innerText();
    assert.ok(!/Test A|Test B/i.test(drawerText), 'Dossier switcher must not contain test fixture labels');
    await page.getByRole('button', { name: /Reset Showcase Data/i }).click();
    await page.waitForTimeout(450);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(800);

    // Zero horizontal overflow & Zero test labels on Chronicle Ledger
    const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(desktopOverflow, false, 'Desktop should have zero horizontal overflow');

    const ledgerText = await page.locator('main').innerText();
    assert.ok(ledgerText.includes('12 / 12'), 'Full-year showcase should cover 12 / 12 months');
    assert.ok(!/Load R1–R4 Edge-Case Pack/i.test(ledgerText), 'Test edge-case button must be removed');

    // Zero-CLS Hero Smoothness Check
    const heroHeights = [];
    for (let i = 0; i < 12; i++) {
      const h = await page.locator('main > div > section').first().evaluate((el) => el.getBoundingClientRect().height);
      heroHeights.push(Math.round(h * 10) / 10);
      await page.waitForTimeout(250);
    }
    assert.ok(Math.max(...heroHeights) - Math.min(...heroHeights) <= 1, 'Hero height should stay stable');

    // Wide Desktop (1920x1080) Fluid Adaptation Check
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(200);
    const wideMetrics = await page.evaluate(() => {
      const container = document.querySelector('main .yira-container');
      const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        containerWidth: container ? container.getBoundingClientRect().width : 0,
        rootPx,
      };
    });
    assert.equal(wideMetrics.overflow, false, '1920x1080 should have zero horizontal overflow');
    assert.ok(wideMetrics.containerWidth > 1400, `Expected fluid container > 1400px at 1920w, got ${wideMetrics.containerWidth}`);
    assert.ok(wideMetrics.rootPx >= 17, `Expected fluid root font >= 17px at 1920w, got ${wideMetrics.rootPx}`);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(200);

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'chronicle-ledger-desktop.png'), fullPage: false });

    // Squint Test capture
    await page.evaluate(() => {
      document.body.style.filter = 'blur(8px)';
    });
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'squint-test-desktop.png'), fullPage: false });
    await page.evaluate(() => {
      document.body.style.filter = '';
    });

    // Resolve pending Q2 duplicate & ingest a custom dated note
    await page.getByRole('button', { name: 'Count Once (Merge)' }).click();
    await page.waitForTimeout(250);
    await page.locator('#note-body').fill('2025-12-22: Archived annual milestones cleanly.');
    await page.getByRole('button', { name: /Add Note/i }).click();
    await page.waitForTimeout(300);

    // Act II: Findings & Plan
    await page.getByRole('menuitem', { name: /02 · Findings/i }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(850);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'evidence-and-plan-desktop.png'), fullPage: false });

    const initialFindingsText = await page.locator('main').innerText();
    assert.ok(initialFindingsText.includes('50%'), 'Should report 50% October drop before leave revision');
    assert.ok(initialFindingsText.includes('Four major public milestones'), 'Should include 4 Q1-Q4 milestones');

    // Supply 10 October leave days + ask working-day rate
    await page.getByRole('button', { name: 'Ten October weekdays were leave days with no work' }).click();
    await page.waitForTimeout(350);
    await page.getByRole('button', { name: 'What about per working day?' }).click();
    await page.waitForTimeout(400);
    const revisedText = await page.locator('main').innerText();
    assert.ok(revisedText.includes('1.0'), 'Should recalculate 1.0 tasks/working day');
    assert.ok(revisedText.includes('4-week trial moving one recurring late call earlier'), 'Should propose 4-week trial');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'evidence-and-plan-revised.png'), fullPage: false });

    // Act III: Privacy Vault & 4 Mascot Story Templates
    await page.getByRole('menuitem', { name: /03 · Privacy/i }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1400);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'privacy-story-vault-desktop.png'), fullPage: false });

    // Journal & compensation are already private; also mark user-context leave private
    await page.getByRole('button', { name: /user-context-leave\.note/i }).click();
    await page.waitForTimeout(700);

    const posterLocator = page.getByTestId('shareable-story-poster');
    await posterLocator.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'privacy-story-vault-redacted.png'), fullPage: false });

    const templateShots = [
      { tab: /02 · Studio Monitor/i, shot: 'story-template-studio-monitor.png' },
      { tab: /03 · Director's Chair/i, shot: 'story-template-directors-chair.png' },
      { tab: /04 · Desk Victory/i, shot: 'story-template-desk-victory.png' },
    ];
    for (const item of templateShots) {
      await page.getByRole('tab', { name: item.tab }).click();
      await page.waitForTimeout(300);
      const imgOk = await posterLocator.locator('img').first().evaluate((img) => img.complete && img.naturalWidth > 0);
      assert.equal(imgOk, true, `Mascot image failed to load for ${item.tab}`);
      const posterText = await posterLocator.innerText();
      assert.ok(!/exhausted/i.test(posterText), `Poster ${item.tab} must omit exhaustion`);
      assert.ok(!/leave/i.test(posterText), `Poster ${item.tab} must omit leave`);
      assert.ok(!/compensation/i.test(posterText), `Poster ${item.tab} must omit compensation`);
      assert.ok(!/1\.0/.test(posterText), `Poster ${item.tab} must omit derived 1.0/day rate`);
      assert.ok(/November/i.test(posterText), `Poster ${item.tab} must retain November launch milestone`);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, item.shot), fullPage: false });
    }

    // Export Modal copy verification
    await page.getByRole('button', { name: /Inspect Recipient Copy & Export/i }).first().click();
    await page.waitForTimeout(250);
    const exportedCopy = await page.getByTestId('exported-shareable-copy').innerText();
    assert.ok(!/exhausted/i.test(exportedCopy), 'Exported copy must omit exhaustion');
    assert.ok(!/leave/i.test(exportedCopy), 'Exported copy must omit leave');
    assert.ok(!/compensation/i.test(exportedCopy), 'Exported copy must omit compensation');
    assert.ok(!/1\.0/.test(exportedCopy), 'Exported copy must omit derived 1.0/day rate');
    assert.ok(/November/i.test(exportedCopy), 'Exported copy must retain November launch milestone');
    await page.getByRole('button', { name: 'Close export modal' }).click();
    await page.waitForTimeout(200);

    // Switch to Product Studio Retro (12-Month Team Showcase)
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await page.waitForTimeout(650);
    await page.getByRole('option', { name: /2025 Product Studio Retro/i }).click();
    await page.waitForTimeout(400);

    await page.getByRole('menuitem', { name: /02 · Findings/i }).click();
    await page.waitForTimeout(650);
    const teamInitial = await page.locator('main').innerText();
    assert.ok(teamInitial.includes('18.4h') && teamInitial.includes('18.6h'), 'Team showcase should show 18.4h–18.6h approval times');
    await page.locator('textarea').fill('Feedback became clearer with fewer revision loops.');
    await page.getByRole('button', { name: 'Apply Clarification' }).click();
    await page.waitForTimeout(350);
    const teamRevised = await page.locator('main').innerText();
    assert.ok(teamRevised.includes('Feedback became clearer with fewer revision loops'), 'Team showcase should update lesson');
    assert.ok(teamRevised.includes('without faster approval turnaround'), 'Team showcase should not claim faster approvals');

    // Sign Out back to /login
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await page.waitForTimeout(650);
    await page.getByRole('button', { name: /Sign Out/i }).click();
    await page.waitForTimeout(400);
    assert.ok(page.url().includes('/login'), `Expected redirect to /login after Sign Out, got ${page.url()}`);

    await context.close();

    // 2. Mobile (390x844) Responsive & Reduced-Motion Checks
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    });
    const mPage = await mobileContext.newPage();
    mPage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    mPage.on('pageerror', (err) => pageErrors.push(err.message));

    await mPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    await mPage.waitForTimeout(400);
    const mobileLoginOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(mobileLoginOverflow, false, 'Mobile Login should have zero horizontal overflow');
    await mPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'login-mobile.png'), fullPage: false });

    await mPage.getByRole('button', { name: /Fill Demo Credentials/i }).click();
    await mPage.getByRole('button', { name: /Enter ALMANAK Archive/i }).click();
    await mPage.waitForTimeout(550);
    const mobileOverflow1 = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(mobileOverflow1, false, 'Mobile Chronicle Ledger should have zero horizontal overflow');
    await mPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'chronicle-ledger-mobile.png'), fullPage: false });

    await mPage.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await mPage.waitForTimeout(250);
    await mPage.getByRole('button', { name: /02 · Findings & Plan/i }).click();
    await mPage.waitForTimeout(350);
    const mobileOverflow2 = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(mobileOverflow2, false, 'Mobile Findings & Plan should have zero horizontal overflow');
    await mPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'evidence-and-plan-mobile.png'), fullPage: false });

    await mPage.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await mPage.waitForTimeout(250);
    await mPage.getByRole('button', { name: /03 · Privacy Vault/i }).click();
    await mPage.waitForTimeout(350);
    const mobileOverflow3 = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(mobileOverflow3, false, 'Mobile Privacy Vault should have zero horizontal overflow');
    await mPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'privacy-story-vault-mobile.png'), fullPage: false });

    await mobileContext.close();

    assert.equal(consoleErrors.length, 0, `Console errors found: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors found: ${pageErrors.join('; ')}`);
    console.log('ALL FULL-SHOWCASE E2E, AUTH, 4 STORY TEMPLATES, REDUCED-MOTION & SCREENSHOT CHECKS PASSED.');
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
