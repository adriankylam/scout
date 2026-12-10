#!/usr/bin/env node
// Check every page in public/: each link, image and script to this site
// points at a file that exists, and each #anchor exists on its page.
//   node tools/check.js
'use strict';
const fs = require('fs');
const path = require('path');
const PUB = path.join(__dirname, '..', 'public');

const html = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html')) html.push(f); } })(PUB);
const ids = new Map();
const idsOf = (file) => {
  if (!ids.has(file)) ids.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return ids.get(file);
};
const unesc = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
let bad = 0; let links = 0;
for (const file of html) {
  // Examples inside code aren't links.
  const src = fs.readFileSync(file, 'utf8').replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, '');
  const pageUrl = '/' + path.relative(PUB, file).split(path.sep).join('/').replace(/index\.html$/, '');
  for (const m of src.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const raw = unesc(m[1]);
    if (/^(https?:|mailto:|data:)/.test(raw)) continue;
    links++;
    const u = new URL(raw, 'http://x' + pageUrl);
    let target = path.join(PUB, decodeURIComponent(u.pathname));
    if (u.pathname.endsWith('/')) target = path.join(target, 'index.html');
    if (!fs.existsSync(target)) { bad++; console.log(`${pageUrl}: missing ${raw}`); continue; }
    if (u.hash && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(u.hash.slice(1)))) { bad++; console.log(`${pageUrl}: no anchor ${raw}`); }
  }
}
console.log(`${html.length} pages, ${links} links to this site, ${bad} broken`);
process.exit(bad ? 1 : 0);
