// Local-only harness. No secrets, DNS, or location providers.
import worker from '../worker/skidz-play-worker.js';
import {readFile} from 'node:fs/promises';
export const start = Date.parse('2027-01-01T06:30:00Z');
export const end = Date.parse('2027-01-01T10:00:00Z');
export const origin = 'https://ride.invalid';
export const token = 'fixture-only';
export function fixture() {
  const values = new Map();
  const kv = {
    async get(key, opts) {
      const v = values.get(key);
      if (!v || v.until <= run.now) return null;
      return opts?.type === 'json' ? JSON.parse(v.text) : v.text;
    },
    async put(key,text,opts={}) {
      const ttl = opts.expirationTtl ?? Infinity;
      if (ttl < 60) throw new Error('KV TTL below minimum');
      values.set(key, {text, until:run.now + ttl * 1000});
    },
    async delete(key) { values.delete(key); }
  };
  const env = {
    SPARKLE_KV:kv, SPARKLE_PUBLISH_TOKEN:token,
    ASSETS:{ async fetch(req) {
      const path = new URL(req.url).pathname;
      if (path !== '/pony.html' && path !== '/pony-share.js') return new Response(null,{status:404});
      return new Response(await readFile(new URL('../client'+path,import.meta.url)),{
        headers:{'Content-Type': path.endsWith('.js') ? 'text/javascript':'text/html; charset=utf-8'}
      });
    }}
  };
  const run = {
    now:start, kv, env, values,
    async handle(req) {
      const old = Date.now;
      Date.now = () => run.now;
      try { return await worker.fetch(req,env); } finally { Date.now=old; }
    },
    get(path='/api/pony') {
      return run.handle(new Request(origin+path));
    },
    post(path,body,headers={}) {
      return run.handle(new Request(origin+path,{method:'POST',headers:{
        origin, 'content-type':'application/json', authorization:'Bearer '+token,...headers
      },body:JSON.stringify(body)}));
    }
  };
  return run;
}
