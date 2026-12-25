import { DurableObject } from 'cloudflare:workers';
import app from './worker.js';
import { state, hash } from './key.js';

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
const NOTE = '<style>#rec{display:flex;align-items:center;gap:4px;padding:0 4px 0 12px;font-size:13px;color:var(--mut)}#rec span{flex:1}#rec button{min-height:36px;border:0;background:none;font-size:13px;padding:0 8px;color:inherit;text-decoration:underline}#rec #rec-h{text-decoration:none;font-size:18px}</style><div id="rec" hidden><span>本站會記錄操作和你輸入的問題，不含姓名和生日。</span><button id="rec-n">關閉記錄</button><button id="rec-h" aria-label="收起說明">×</button></div>';
const EDITS = {
  '/': [['</header>', '</header>' + NOTE]],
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
  for (const [a, b] of EDITS[path]) t = t.replace(a, () => b);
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
