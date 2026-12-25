// 部署時把 Build 區的 SETUP_KEY 轉成雜湊給網站比對；原文不會寫進網站，也不會印在紀錄裡
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const n = Object.keys(process.env).find(k => k.normalize('NFKC').trim().toUpperCase().replace(/[\s-]+/g, '_') === 'SETUP_KEY');
const v = (n ? process.env[n] : '').trim();
const state = !v ? 'missing' : v.length < 12 ? 'short' : 'ok';
const hash = state === 'ok' ? createHash('sha256').update(v).digest('hex') : '';
writeFileSync('key.js', `export const state = '${state}';\nexport const hash = '${hash}';\n`);
console.log('SETUP_KEY:', state);
