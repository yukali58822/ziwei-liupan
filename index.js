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
    const res = await app.fetch(req, e, ctx);
    if (Date.now() - last > 216e5) {
      last = Date.now();
      ctx.waitUntil(app.scheduled(null, e).catch(x => console.error(x)));
    }
    return res;
  }
};
