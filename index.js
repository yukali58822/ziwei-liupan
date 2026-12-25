import app from './worker.js';
let last = 0;
export default {
  async fetch(req, env, ctx) {
    const res = await app.fetch(req, env, ctx);
    if (Date.now() - last > 216e5) {
      last = Date.now();
      ctx.waitUntil(app.scheduled(null, env).catch(e => console.error(e)));
    }
    return res;
  }
};
