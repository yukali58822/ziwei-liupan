import { DurableObject } from 'cloudflare:workers';
import app from './worker.js';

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
    const key = await setupKey(env);
    // 只回報有沒有讀到設定碼，不顯示內容
    if (new URL(req.url).pathname === '/api/setup-check') return Response.json({ key: !key ? 'missing' : key.length < 12 ? 'short' : 'ok' }, { headers: { 'cache-control': 'no-store' } });
    const e = { SETUP_KEY: key, DB: open(env.STORE.get(env.STORE.idFromName('main'))) };
    const res = await app.fetch(req, e, ctx);
    if (Date.now() - last > 216e5) {
      last = Date.now();
      ctx.waitUntil(app.scheduled(null, e).catch(x => console.error(x)));
    }
    return res;
  }
};
