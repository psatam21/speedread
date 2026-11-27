// Live-web smoke test: runs the extension's read and bionic commands on real external sites.
// Not part of `npm run ext:test` (needs the internet, sites change). Some sites (e.g. Wikipedia)
// refuse automated browsers; those rows show the site's block page, not an extension bug. Run:
//   EXT_CHANNEL=msedge node scripts/test-extension-live.mjs
// The test copy gets <all_urls> to stand in for the activeTab grant a toolbar click gives.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { prepareExtension, launch, command } from './extension-harness.mjs';

const SITES = [
  'https://en.wikipedia.org/wiki/Speed_reading',
  'https://developer.mozilla.org/en-US/docs/Web/HTML',
  'https://github.com/microsoft/playwright',
  'https://www.bbc.com/news',
  'https://www.theguardian.com/international',
  'https://paulgraham.com/greatwork.html',
  'https://www.gutenberg.org/files/1342/1342-h/1342-h.htm',
  'https://docs.astro.build/en/getting-started/',
  'https://www.theverge.com/',
  'https://blog.cloudflare.com/',
  'https://www.smashingmagazine.com/2024/01/accessibility-standards-empower-better-chart-visual-design/',
  'https://css-tricks.com/snippets/css/a-guide-to-flexbox/',
  'https://www.npr.org/',
  'https://simonwillison.net/',
  'https://news.ycombinator.com/',
  'https://arxiv.org/abs/1706.03762',
  'https://www.nytimes.com/',
  'https://medium.com/',
  'https://briskread.com/blog/spreeder-review',
];

const ext = await prepareExtension();
const mf = path.join(ext.extDir, 'manifest.json');
const m = JSON.parse(fs.readFileSync(mf, 'utf8'));
m.host_permissions = ['<all_urls>'];
fs.writeFileSync(mf, JSON.stringify(m, null, 2));

const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'briskread-live-'));
const { ctx, sw } = await launch({ extDir: ext.extDir, profileDir });
for (const p of ctx.pages()) if (p.url().includes('options.html')) await p.close();

const ui = (page) => page.locator('briskread-overlay');
const rows = [];
for (const url of SITES) {
  const row = { url, read: 'FAIL', words: 0, title: '', bionic: 'FAIL', errors: [] };
  const page = await ctx.newPage();
  page.on('pageerror', (e) => row.errors.push(String(e.message).slice(0, 80)));
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2500);
    await command(sw, page, 'speed-read-tab');
    await ui(page).locator('.doc-meta').waitFor({ timeout: 10000 });
    row.title = ((await ui(page).locator('.doc-title').textContent()) || '').trim().slice(0, 50);
    const meta = await ui(page).locator('.doc-meta').textContent();
    row.words = Number((meta.match(/^([\d,]+) words/) || [0, '0'])[1].replace(/,/g, ''));
    row.read = row.words >= 40 ? 'OK' : 'THIN';
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await command(sw, page, 'bionic-tab');
    await page.waitForTimeout(800);
    const on = await page.evaluate(() => document.querySelectorAll('brisk-b').length);
    await command(sw, page, 'bionic-tab');
    await page.waitForTimeout(500);
    const left = await page.evaluate(() => document.querySelectorAll('brisk-b').length);
    row.bionic = on > 0 && left === 0 ? 'OK' : on > 0 ? `ON, ${left} left after off` : 'FAIL';
  } catch (e) {
    row.errors.push(String(e.message).split('\n')[0].slice(0, 90));
  }
  rows.push(row);
  console.log(`${row.read.padEnd(4)} ${String(row.words).padStart(6)}w  bionic:${row.bionic.padEnd(17)} ${url}  "${row.title}"${row.errors.length ? '  ! ' + row.errors[0] : ''}`);
  await page.close();
}
await ctx.close();
const ok = rows.filter((r) => r.read === 'OK').length;
console.log(`\nRead OK on ${ok}/${rows.length} live sites.`);
