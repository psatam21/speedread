// Tell Bing (and other IndexNow engines) about every URL in the live sitemap.
// Run after a production deploy:  node scripts/indexnow-ping.mjs
// The key file public/<key>.txt must already be live at https://briskread.com/<key>.txt.
import fs from 'node:fs';

const HOST = 'briskread.com';
const keyFile = fs.readdirSync('public').find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('No IndexNow key file (32 hex chars .txt) in public/');
const key = keyFile.replace('.txt', '');

const live = await fetch(`https://${HOST}/${keyFile}`).then((r) => r.text()).catch(() => '');
if (live.trim() !== key) throw new Error(`Key file not live yet at https://${HOST}/${keyFile}; deploy first.`);

const xml = await fetch(`https://${HOST}/sitemap-0.xml`).then((r) => r.text());
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList }),
});
console.log(`IndexNow: submitted ${urlList.length} URLs -> HTTP ${res.status}`);
if (res.status >= 400) process.exit(1);
