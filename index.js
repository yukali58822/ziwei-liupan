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

let last = 0;
export default {
  async fetch(req, env, ctx) {
    const e = { SETUP_KEY: env.SETUP_KEY, DB: open(env.STORE.get(env.STORE.idFromName('main'))) };
    const res = await app.fetch(req, e, ctx);
    if (Date.now() - last > 216e5) {
      last = Date.now();
      ctx.waitUntil(app.scheduled(null, e).catch(x => console.error(x)));
    }
    return res;
  }
};
