import { DurableObject } from 'cloudflare:workers';
import app from './worker.js';
import { state, hash } from './key.js'; import { FIT } from './visitor.js'; FIT['/'].push(['</title>', '</title><meta name="description" content="紫微斗數排盤：命盤、大限、流年、流月、流日，還有合盤與紫占。"><meta property="og:type" content="website"><meta property="og:title" content="紫微流盤"><meta property="og:description" content="紫微斗數排盤：命盤、大限、流年、流月、流日，還有合盤與紫占。">']);

// 使用紀錄資料庫：存在網站自己的 SQLite 裡，不需要另外建立 D1
export class Store extends DurableObject {
  run(list) {
    const sql = this.ctx.storage.sql;
    return this.ctx.storage.transactionSync(() => list.map(([q, args]) => {
      const cur = sql.exec(q, ...args), results = cur.toArray();
      return { results, success: true, meta: { changes: cur.rowsWritten } };
    }));
  }
}

const open = stub => {
  const stmt = (q, args = []) => ({
    q, args,
    bind: (...a) => stmt(q, a),
    all: async () => (await stub.run([[q, args]]))[0],
    run: async () => (await stub.run([[q, args]]))[0],
    first: async () => (await stub.run([[q, args]]))[0].results[0] ?? null
  });
  return { prepare: q => stmt(q), batch: l => stub.run(l.map(s => [s.q, s.args])) };
};

// 設定碼：名稱的大小寫、空格、全形差異都接受
const setupKey = async env => {
  const n = Object.keys(env).find(k => k.normalize('NFKC').trim().toUpperCase().replace(/[\s-]+/g, '_') === 'SETUP_KEY');
  let v = n && env[n];
  if (v && typeof v.get === 'function') v = await v.get();
  return typeof v === 'string' ? v.trim() : '';
};

// 自動記錄：不跳出詢問視窗，頁面上留一行說明，可隨時關閉記錄
const NOTE = '<style>#rec{display:flex;justify-content:flex-end;align-items:center;font-size:10px;line-height:16px;height:16px;padding:0 4px;color:var(--mut)}#rec[hidden]{display:none}#rec button{min-height:0;height:16px;border:0;background:none;font-size:10px;line-height:16px;padding:0 6px;color:inherit}</style><div id="rec" hidden><span>本站會記錄操作與提問</span><button id="rec-n"><u>關閉記錄</u></button><button id="rec-h" aria-label="收起說明">×</button></div>';
const EDITS = {
  '/': [['</header>', '</header>' + NOTE], ['<div class="seg"><label><input type="radio" name="tm"', '<div class="seg" hidden><label><input type="radio" name="tm"']], /* 生日只選時辰，舊命例自動換成對應時辰 */ '/app.js': [["const fill=c=>{", "const fill=c=>{if(c.tm!=='b')try{const b=birth(c);c={...c,tm:'b',ti:b.ti,...(b.n!==b.n0?{cal:'s',leap:0,...fromN(b.n)}:{})}}catch{}"], ["$(c.tm==='b'?'f-branch':'f-exact').checked=true", "$('f-branch').checked=true"]],
  '/track.js': [
    ["if(ok==='1')yes();else if(ok==='0')count();else box.hidden=false;", "if(ok==='0')count();else yes();"],
    ["'目前：已同意記錄操作和問題。'", "'目前：會記錄你的操作和問題。'"],
    ["\nstate();\n}", "\nstate();const rec=document.getElementById('rec');rec.hidden=ok==='0'||g('zt-seen')==='1';document.getElementById('rec-h').onclick=()=>{rec.hidden=true;p('zt-seen','1')};document.getElementById('rec-n').onclick=()=>{ok='0';p('zt-ok','0');q=[];rec.hidden=true;state()};\n}"]
  ],
  '/admin': [['只有同意的訪客會出現操作和問題；不同意的人只計入匿名造訪。', '訪客預設會記錄操作和問題；自己關閉記錄的人只計入匿名造訪。']],
  '/admin.js': [["'已同意訪客'", "'訪客人數'"], ["'不同意或未選擇'", "'已關閉記錄'"]]
};
const edit = async (path, res) => {
  if (!EDITS[path] || res.status !== 200) return res;
  let t = await res.text();
  for (const [a, b] of [...EDITS[path], ...(FIT[path] || [])]) t = t.replace(a, () => b);
  return new Response(t, { headers: res.headers });
};

let last = 0;
export default {
  async fetch(req, env, ctx) {
    let key = await setupKey(env);
    const path = new URL(req.url).pathname;
    // 只回報有沒有讀到設定碼，不顯示內容
    if (path === '/api/setup-check') return Response.json({ key: key.length >= 12 ? 'ok' : key ? 'short' : state }, { headers: { 'cache-control': 'no-store' } });
    // 執行區沒有設定碼時，改用部署時留下的雜湊比對
    if (key.length < 12 && hash) {
      key = hash;
      if (path === '/api/admin/setup' && req.method === 'POST') {
        const typed = await req.clone().json().then(b => String(b.key ?? '').trim()).catch(() => '');
        const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(typed));
        const h = [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
        key = h === hash ? typed : hash + ':no';
      }
    }
    const e = { SETUP_KEY: key, DB: open(env.STORE.get(env.STORE.idFromName('main'))) };
    const res = await edit(path, await app.fetch(req, e, ctx));
    if (Date.now() - last > 216e5) {
      last = Date.now();
      ctx.waitUntil(app.scheduled(null, e).catch(x => console.error(x)));
    }
    return res;
  }
};
