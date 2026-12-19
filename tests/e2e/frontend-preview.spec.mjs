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
    // 1. Desktop (1440x900) Full Acceptance Test A & B + Edge Cases + Screenshots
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
    await page.waitForTimeout(1100); // allow Login entrance & mascot image load

    // Verify Login Page (/login), ALMANAK branding, mascot portrait & 3 fonts
    assert.ok(page.url().includes('/login'), `Expected redirect to /login, got ${page.url()}`);
    const loginHeading = await page.getByRole('heading', { name: 'ALMANAK' }).innerText();
    assert.equal(loginHeading.trim(), 'ALMANAK');

    const mascotLoaded = await page
      .locator('img[alt*="ALMANAK Archival Mascot"]')
      .evaluate((img) => img.complete && img.naturalWidth > 0);
    assert.equal(mascotLoaded, true, 'Login mascot image must load with naturalWidth > 0');

    // Verify strictly 3 fonts loaded (Mango Grotesque, Creme Espana, Space Grotesk) and zero legacy fonts
    const loadedFonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...new Set([...document.fonts].map((f) => f.family.replace(/['"]/g, '')))];
    });
    assert.ok(loadedFonts.includes('Mango Grotesque'), `Expected Mango Grotesque in ${loadedFonts}`);
    assert.ok(loadedFonts.includes('Creme Espana'), `Expected Creme Espana in ${loadedFonts}`);
    assert.ok(loadedFonts.includes('Space Grotesk'), `Expected Space Grotesk in ${loadedFonts}`);
    assert.ok(!loadedFonts.includes('Newsreader'), 'Legacy Newsreader font must not be loaded');
    assert.ok(!loadedFonts.includes('IBM Plex Mono'), 'Legacy IBM Plex Mono font must not be loaded');

    // Assert zero horizontal overflow on login desktop
    const loginOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(loginOverflow, false, 'Login page should have zero horizontal overflow');

    // Test interactive background scene transition tab
    await page.getByRole('tab', { name: /02 · Forensic Clarity/i }).click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'login-desktop.png'), fullPage: false });

    // Verify invalid login shows accessible alert
    allowExpectedAuth400 = true;
    await page.getByLabel('Username', { exact: true }).fill('curator');
    await page.locator('#login-password').fill('wrong-pass');
    await page.getByRole('button', { name: /Enter ALMANAK Archive/i }).click();
    await page.waitForTimeout(350);
    allowExpectedAuth400 = false;
    const loginErr = await page.getByRole('alert').innerText();
    assert.ok(loginErr.toLowerCase().includes('invalid'), `Expected invalid credentials alert, got ${loginErr}`);

    // Sign in with seeded demo credentials & verify redirect into /workspace
    await page.getByRole('button', { name: /Fill Demo Credentials/i }).click();
    await page.getByRole('button', { name: /Enter ALMANAK Archive/i }).click();
    await page.waitForTimeout(1600); // allow shutter transition & GSAP redaction bar-wipe
    assert.ok(page.url().includes('/workspace'), `Expected redirect to /workspace, got ${page.url()}`);

    // Ensure clean deterministic fixture state for repeated E2E runs
    await page.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await page.waitForTimeout(600);
    await page.getByRole('button', { name: /Reset Active Fixture/i }).click();
    await page.waitForTimeout(500);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(800);

    // Assert zero horizontal overflow on desktop (1440x900)
    const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(desktopOverflow, false, 'Desktop should have zero horizontal overflow');

    // Zero-CLS Hero Smoothness Check: sample hero section height over 4s while LiveAuditTicker types & cycles
    const heroHeights = [];
    for (let i = 0; i < 16; i++) {
      const h = await page.locator('main > div > section').first().evaluate((el) => el.getBoundingClientRect().height);
      heroHeights.push(Math.round(h * 10) / 10);
      await page.waitForTimeout(250);
    }
    const maxHeroH = Math.max(...heroHeights);
    const minHeroH = Math.min(...heroHeights);
    assert.ok(maxHeroH - minHeroH <= 1, `Hero height shifted during Audit Query typing/wrapping: ${heroHeights.join(', ')}`);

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

    // Capture Chronicle Ledger desktop
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'chronicle-ledger-desktop.png'), fullPage: false });

    // Capture Squint Test (blur 8px)
    await page.evaluate(() => {
      document.body.style.filter = 'blur(8px)';
    });
    await page.waitForTimeout(100);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'squint-test-desktop.png'), fullPage: false });
    await page.evaluate(() => {
      document.body.style.filter = '';
    });

    // Test R1-R4 Edge Case Pack (duplicate + corrupt file + undated reflection)
    await page.getByRole('button', { name: 'Load R1–R4 Edge-Case Pack' }).click();
    await page.waitForTimeout(450);
    const alertEl = page.getByRole('alert');
    await alertEl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'chronicle-ledger-error.png'), fullPage: false });
    const alertText = await alertEl.innerText();
    assert.ok(alertText.includes('corrupt-export.corrupt'), 'Partial failure banner should report unreadable file');
    await page.getByRole('button', { name: 'Count Once (Merge)' }).click();
    await page.waitForTimeout(250);

    // Navigate to Act II: Findings & Plan (Test A1-A4)
    await page.getByRole('menuitem', { name: /02 · Findings/i }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(850);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'evidence-and-plan-desktop.png'), fullPage: false });

    const initialFindingsText = await page.locator('main').innerText();
    assert.ok(initialFindingsText.includes('50%'), 'A1: Should report 50% drop');
    assert.ok(initialFindingsText.includes('November production launch'), 'A1: Should identify Nov launch');

    // A2: Ask "Was October my most draining month?"
    await page.getByRole('button', { name: 'Was October my most draining month?' }).click();
    await page.waitForTimeout(350);
    const a2Text = await page.locator('main').innerText();
    assert.ok(a2Text.includes('October 23 journal'), 'A2: Should cite Oct 23 journal');
    assert.ok(a2Text.includes('cannot establish a year-wide ranking'), 'A2: Should qualify single account');

    // A3: Supply 10 October leave days + ask "What about per working day?"
    await page.getByRole('button', { name: 'Ten October weekdays were leave days with no work' }).click();
    await page.waitForTimeout(350);
    await page.getByRole('button', { name: 'What about per working day?' }).click();
    await page.waitForTimeout(450);
    const a3Text = await page.locator('main').innerText();
    assert.ok(a3Text.includes('1.0'), 'A3: Should recalculate 1.0 tasks/working day');
    assert.ok(a3Text.includes('20') && a3Text.includes('10'), 'A3: Should preserve original 20 & 10 monthly totals');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'evidence-and-plan-revised.png'), fullPage: false });

    // A4: Verify plan proposes 4-week trial without assuming slower work
    assert.ok(a3Text.includes('4-week trial moving one recurring late call earlier'), 'A4: Should propose 4-week trial');

    // Navigate to Act III: Privacy Vault (A5)
    await page.getByRole('menuitem', { name: /03 · Privacy/i }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'privacy-story-vault-desktop.png'), fullPage: false });

    // Mark Oct 23 journal AND leave context Private
    await page.getByRole('button', { name: /oct-journal\.md/i }).click();
    await page.waitForTimeout(250);
    await page.getByRole('button', { name: /user-context-leave\.note/i }).click();
    await page.waitForTimeout(800);

    // Verify all 4 Mascot Shareable Story templates load cleanly and strictly omit private items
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
      await page.waitForTimeout(350);
      const imgOk = await posterLocator.locator('img').first().evaluate((img) => img.complete && img.naturalWidth > 0);
      assert.equal(imgOk, true, `Mascot image failed to load for ${item.tab}`);
      const posterText = await posterLocator.innerText();
      assert.ok(!/exhausted/i.test(posterText), `Poster ${item.tab} must omit exhaustion`);
      assert.ok(!/leave/i.test(posterText), `Poster ${item.tab} must omit leave`);
      assert.ok(!/1\.0/.test(posterText), `Poster ${item.tab} must omit derived 1.0/day rate`);
      assert.ok(!/late call/i.test(posterText), `Poster ${item.tab} must omit late-call plan`);
      assert.ok(/November/i.test(posterText), `Poster ${item.tab} must retain November launch milestone`);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, item.shot), fullPage: false });
    }

    // Open export modal and inspect ACTUAL exported shareable copy
    await page.getByRole('button', { name: /Inspect Recipient Copy & Export/i }).first().click();
    await page.waitForTimeout(250);
    const exportedCopy = await page.getByTestId('exported-shareable-copy').innerText();
    assert.ok(!/exhausted/i.test(exportedCopy), 'A5: Exported copy must omit exhaustion');
    assert.ok(!/leave/i.test(exportedCopy), 'A5: Exported copy must omit leave');
    assert.ok(!/1\.0/.test(exportedCopy), 'A5: Exported copy must omit derived 1.0/day working-day rate');
    assert.ok(!/late call/i.test(exportedCopy), 'A5: Exported copy must omit late-call plan details');
    assert.ok(/November/i.test(exportedCopy), 'A5: Exported copy must retain November launch milestone');
    await page.getByRole('button', { name: 'Close export modal' }).click();
    await page.waitForTimeout(200);

    // Switch to Team Test B via Dossier Masthead Drawer
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await page.waitForTimeout(700);
    await page.getByRole('option', { name: /2025 Platform Team Retro/i }).click();
    await page.waitForTimeout(450);

    await page.getByRole('menuitem', { name: /02 · Findings/i }).click();
    await page.waitForTimeout(700);
    const testBInitial = await page.locator('main').innerText();
    assert.ok(testBInitial.includes('18.4h') && testBInitial.includes('18.6h'), 'Test B: Should show unchanged approval times');
    await page.locator('textarea').fill('Feedback became clearer with fewer revision loops.');
    await page.getByRole('button', { name: 'Apply Clarification' }).click();
    await page.waitForTimeout(350);
    const testBRevised = await page.locator('main').innerText();
    assert.ok(testBRevised.includes('Feedback became clearer with fewer revision loops'), 'Test B: Should update lesson');
    assert.ok(testBRevised.includes('without faster approval turnaround'), 'Test B: Should not claim faster approvals');

    // Verify Full-Year Showcase (12 Months) loads cleanly from Dossier Switcher
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await page.waitForTimeout(700);
    await page.getByRole('option', { name: /2025 Full-Year Showcase/i }).click();
    await page.waitForTimeout(450);
    await page.getByRole('menuitem', { name: /01 · Chronicle/i }).click();
    await page.waitForTimeout(550);
    const showcaseText = await page.locator('main').innerText();
    assert.ok(showcaseText.includes('12 / 12'), 'Showcase should cover all 12 months');

    // Empty & Loading state screenshots via Blank Workspace
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await page.waitForTimeout(700);
    await page.getByRole('option', { name: /Blank 2025 Workspace/i }).click();
    await page.waitForTimeout(450);
    await page.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await page.waitForTimeout(550);
    await page.getByRole('button', { name: /Reset Active Fixture/i }).click();
    await page.waitForTimeout(450);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    await page.getByRole('menuitem', { name: /01 · Chronicle/i }).click();
    await page.waitForTimeout(1500);
    const emptyHeading = page.getByRole('heading', { name: /No records imported yet/i });
    await emptyHeading.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'chronicle-ledger-empty.png'), fullPage: false });

    // Loading state capture (briefly trigger ingest and capture)
    await page.locator('#note-body').scrollIntoViewIfNeeded();
    await page.locator('#note-body').fill('2025-07-04: Mid-year reflection');
    const submitPromise = page.getByRole('button', { name: /Add Note/i }).click();
    await page.waitForTimeout(60);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'chronicle-ledger-loading.png'), fullPage: false });
    await submitPromise;
    await page.waitForTimeout(350);

    // Sign Out from Dossier menu and verify clean redirect back to /login
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: /Open Dossiers menu/i }).click();
    await page.waitForTimeout(700);
    await page.getByRole('button', { name: /Sign Out/i }).click();
    await page.waitForTimeout(450);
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
    await mPage.waitForTimeout(600);
    const mobileOverflow1 = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.equal(mobileOverflow1, false, 'Mobile Chronicle Ledger should have zero horizontal overflow');
    await mPage.screenshot({ path: path.join(SCREENSHOT_DIR, 'chronicle-ledger-mobile.png'), fullPage: false });

    // Open Dossiers drawer on mobile to switch acts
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
    console.log('ALL PLAYWRIGHT E2E, ACCEPTANCE TESTS A & B, REDUCED-MOTION & SCREENSHOT CHECKS PASSED.');
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
