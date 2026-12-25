// 一次性設定連結：這裡只放雜湊，無法反推出連結；後台密碼設好後就失效
import { writeFileSync } from 'node:fs';
const hash = 'fdc469e8ad4451c5b3f6506949f817c15c6f7bfd61709555d8bbe1bc7b059300';
writeFileSync('key.js', `export const state = 'ok';\nexport const hash = '${hash}';\n`);
