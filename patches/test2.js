/* Account-switch guard test: user1's device data must not reach user2. */
const fs = require('fs');
const P = '/workspace/synctest';
const t1 = JSON.parse(fs.readFileSync(P + '/token.json', 'utf8'));
const AUTH = 'sb-biwcwwxsauineaowreot-auth-token';
const STORE = 'omar-dev-dict-v1';
const KEY = 'sb_publishable_qDAFSNM5vXuEFEh6ma7Xaw_Se8DCQQu';

class FakeStorage {
  constructor() { this.m = new Map(); }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.m.set(k, String(v)); }
  removeItem(k) { this.m.delete(k); }
}
globalThis.Storage = { prototype: { removeItem: FakeStorage.prototype.removeItem } };
const store = new FakeStorage();
globalThis.localStorage = store;
globalThis.sessionStorage = new FakeStorage();
const sync = require('/workspace/sync/omax-sync.js');

async function rest(p, tok) {
  const r = await fetch('https://biwcwwxsauineaowreot.supabase.co' + p, {
    headers: { apikey: KEY, Authorization: 'Bearer ' + tok }
  });
  return r.json();
}
async function signIn(email, password) {
  const r = await fetch('https://biwcwwxsauineaowreot.supabase.co/auth/v1/token?grant_type=password', {
    method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return r.json();
}

(async () => {
  const out = [];
  const check = (n, ok, x) => out.push([n, ok ? 'PASS' : 'FAIL', x || '']);

  const c2 = JSON.parse(fs.readFileSync(P + '/creds2.json', 'utf8'));
  const s2 = await signIn(c2.email, c2.password);
  if (!s2.access_token) { console.log('sign-in failed', JSON.stringify(s2).slice(0, 200)); return; }
  const UID1 = t1.user.id, UID2 = s2.user.id;
  // clean user2's account so the run starts from zero
  for (const t of ['omax_saved_words','omax_progress','omax_recent']) {
    await fetch('https://biwcwwxsauineaowreot.supabase.co/rest/v1/' + t + '?user_id=eq.' + UID2, {
      method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + s2.access_token }
    });
  }

  // Device holds user1's data and knows it belongs to user1
  store.setItem(AUTH, JSON.stringify({ access_token: t1.access_token, user: { id: UID1 } }));
  const raw = (k, v) => FakeStorage.prototype.setItem.call(store, k, v);
  raw(STORE, JSON.stringify({ theme: 'dark', lang: 'en', dialect: 'eg', favorites: ['closure', 'promise'], learned: ['closure'], recent: ['closure'], speechRate: 1, displayName: 'Omar', namePromptSeen: true }));
  raw('omax:sync-owner:v1', UID1);
  check('device starts with user1 words', JSON.parse(FakeStorage.prototype.getItem.call(store, STORE)).favorites.length === 2);

  // user2 signs in on the same device
  store.setItem(AUTH, JSON.stringify({ access_token: s2.access_token, user: { id: UID2 } }));
  await new Promise(r => setTimeout(r, 1500));
  sync._internals.adoptAccount({ uid: UID2 });
  const after = JSON.parse(store.getItem(STORE) || '{}');
  check('local words quarantined on account switch', (after.favorites || []).length === 0 && (after.learned || []).length === 0, JSON.stringify(after.favorites));
  check('owner tag moved to user2', store.getItem('omax:sync-owner:v1') === UID2);

  await sync.push();
  const u2words = await rest('/rest/v1/omax_saved_words?select=term_slug', s2.access_token);
  check('user2 account has no words from user1', Array.isArray(u2words) && u2words.length === 0, JSON.stringify(u2words));

  // A row explicitly tagged with user1 pushed under user2 must be dropped server-side
  const r = await fetch('https://biwcwwxsauineaowreot.supabase.co/rest/v1/rpc/omax_merge_saved_words', {
    method: 'POST',
    headers: { apikey: KEY, Authorization: 'Bearer ' + s2.access_token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_rows: [{ term_slug: 'prototype', saved_at: new Date().toISOString(), owner: UID1 }], p_device: 'x' })
  });
  const n = await r.json();
  const u2after = await rest('/rest/v1/omax_saved_words?select=term_slug', s2.access_token);
  check('foreign-tagged row dropped by server', n === 0 && u2after.length === 0, 'rpc=' + JSON.stringify(n) + ' rows=' + JSON.stringify(u2after));

  // And the user1 account still has its own words untouched
  const u1 = await rest('/rest/v1/omax_saved_words?select=term_slug,removed_at', t1.access_token);
  check('user1 words intact', u1.length >= 1, JSON.stringify(u1));

  for (const r of out) console.log(r[1].padEnd(5), r[0], r[2] ? '| ' + r[2] : '');
  console.log(out.some(r => r[1] === 'FAIL') ? '\nSOME FAILED' : '\nALL PASS');
})();
