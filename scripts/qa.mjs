// Headless click-through of every case in both languages: node scripts/qa.mjs [folder for screenshots]
// Needs QA_PLAYWRIGHT (path to playwright-core/index.js) and QA_CHROME (a Chrome or headless-shell executable).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { serve } from './serve.mjs';
import { CASES } from '../src/cases.js';
import { EXAMPLES } from '../src/examples.js';

const { chromium } = (await import(pathToFileURL(process.env.QA_PLAYWRIGHT).href)).default;
const dir = process.argv[2] || path.join(os.tmpdir(), 'tellover-qa');
fs.mkdirSync(dir, { recursive: true });
const server = await serve(8927);
const browser = await chromium.launch({ executablePath: process.env.QA_CHROME, headless: true, args: ['--disable-gpu'] });
const fails = [];
let passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { fails.push(msg); console.log('FAIL', msg); } };

for (const [w, h] of [[1280, 800], [768, 1024], [375, 812]]) for (const lang of ['en', 'ko']) {
  const tag = `${w}-${lang}`;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [], outside = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('request', (r) => !r.url().startsWith('http://127.0.0.1:8927') && outside.push(r.url()));
  await page.goto(`http://127.0.0.1:8927/${lang === 'ko' ? '?lang=ko' : ''}`, { waitUntil: 'networkidle' });
  const over = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(await over() <= 0, `${tag} overflow at start ${await over()}`);
  await page.screenshot({ path: `${dir}/${tag}-start.png` });

  await page.click('[data-do=check]');
  ok(await page.isVisible('#error'), `${tag} empty handover is refused with a message`);
  for (const c of CASES) {
    await page.click(`[data-case=${c.id}]`);
    await page.click('[data-do=sample]');
    ok(await page.inputValue('#said') === EXAMPLES[c.id].slips[lang], `${tag} ${c.id} example filled in`);
    await page.click('[data-do=check]');
    ok(await page.locator('.chart .fact.wrong').count() >= 2, `${tag} ${c.id} red marks on the chart`);
    ok(await page.locator('.chart .fact.missing').count() >= 1, `${tag} ${c.id} yellow marks on the chart`);
    ok(!/undefined|NaN|\[object/.test(await page.innerText('body')), `${tag} ${c.id} no broken text`);
    ok(await over() <= 0, `${tag} ${c.id} overflow after check ${await over()}`);
    if (c.id === 'heart' || c.id === 'stroke') {
      await page.screenshot({ path: `${dir}/${tag}-${c.id}.png` });
      await page.screenshot({ path: `${dir}/${tag}-${c.id}-full.png`, fullPage: true });
    }
    await page.click('.result [data-show]');
    ok(await page.evaluate(() => document.activeElement.id.startsWith('chart-')), `${tag} ${c.id} "show on the chart" moves the focus`);
    await page.click('[data-do=retry]');
    ok(await page.isVisible('.coversheet'), `${tag} ${c.id} retry covers the chart`);
    await page.fill('#said', EXAMPLES[c.id].complete[lang]);
    await page.click('[data-do=check]');
    ok(await page.isVisible('.allright') && await page.locator('.chart .fact.wrong, .chart .fact.missing').count() === 0, `${tag} ${c.id} complete handover has no marks to fix`);
    ok(await page.locator('.attempts tbody tr').count() === 2, `${tag} ${c.id} two attempts listed`);
  }
  await page.screenshot({ path: `${dir}/${tag}-complete-full.png`, fullPage: true });
  // hostile text must stay text
  await page.fill('#said', '<img src=x onerror=alert(1)> left hip replacement');
  await page.click('[data-do=check]');
  ok(await page.locator('main img').count() === 0, `${tag} typed HTML is escaped`);
  // names, contrast of the text that matters
  const nameless = await page.evaluate(() => [...document.querySelectorAll('button,a,textarea')].filter((e) => !(e.textContent.trim() || e.labels?.length || e.getAttribute('aria-label'))).length);
  ok(nameless === 0, `${tag} every control has a name`);
  const small = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetHeight && b.offsetHeight < 28).length);
  ok(small === 0, `${tag} no tiny buttons`);
  const low = await page.evaluate(() => {
    const px = (c) => c.match(/[\d.]+/g).map(Number);
    const lum = ([r, g, b]) => [r, g, b].map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
    const bad = [];
    for (const e of document.querySelectorAll('body *')) {
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || !e.offsetParent || e.closest('.sr') || e.disabled) continue;
      let p = e, bg;
      while (p && (!(bg = px(getComputedStyle(p).backgroundColor)) || bg[3] === 0)) p = p.parentElement;
      const a = lum(px(getComputedStyle(e).color)), b = lum(bg);
      const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (r < 4.5) bad.push(`${e.className || e.tagName} ${r.toFixed(2)}`);
    }
    return [...new Set(bad)];
  });
  ok(low.length === 0, `${tag} contrast below 4.5: ${low}`);
  ok(errors.length === 0, `${tag} console errors: ${errors}`);
  ok(outside.length === 0, `${tag} requests to other hosts: ${outside}`);
  await ctx.close();
}

// keyboard only
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
await page.goto('http://127.0.0.1:8927/', { waitUntil: 'networkidle' });
await page.focus('#said');
await page.keyboard.type('Left hip replacement.');
await page.keyboard.press('Control+Enter');
ok(await page.isVisible('#result'), 'Ctrl+Enter checks the handover');
ok(/1 wrong/.test(await page.textContent('#live')), 'the result is announced to screen readers');
await browser.close();
server.close();
console.log(`${passed} checks passed, ${fails.length} failed. Screenshots in ${dir}`);
process.exit(fails.length ? 1 : 0);
