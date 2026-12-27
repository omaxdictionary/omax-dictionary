/* End-to-end test of omax-sync.js against the real project, as a seeded test user.
 * Resets the test account first so every run starts from zero. */
const fs = require('fs');
const P = '/workspace/synctest';
const tokFile = JSON.parse(fs.readFileSync(P + '/token.json', 'utf8'));
const ACCESS = tokFile.access_token;
const UID = tokFile.user.id;
const BASE = 'https://biwcwwxsauineaowreot.supabase.co';
const KEY = 'sb_publishable_qDAFSNM5vXuEFEh6ma7Xaw_Se8DCQQu';
const AUTH = 'sb-biwcwwxsauineaowreot-auth-token';
const STORE = 'omar-dev-dict-v1';
const CHAT = 'omax:conversations:v1';

class FakeStorage {
  constructor() { this.m = new Map(); }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; }
  setItem(k, v) { this.m.set(k, String(v)); }
  removeItem(k) { this.m.delete(k); }
  clear() { this.m.clear(); }
}
globalThis.Storage = { prototype: { removeItem: FakeStorage.prototype.removeItem } };
const store = new FakeStorage();
globalThis.localStorage = store;
globalThis.sessionStorage = new FakeStorage();
const sync = require('/workspace/sync/omax-sync.js');

const hdr = (tok) => ({ apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' });
async function rest(p, opts = {}) {
  const r = await fetch(BASE + p, { method: opts.method || 'GET', headers: hdr(opts.tok || ACCESS), body: opts.body });
  const t = await r.text();
  if (!r.ok) throw new Error(p + ' ' + r.status + ' ' + t.slice(0, 150));
  return t ? JSON.parse(t) : null;
}
async function wipe(tok) {
  for (const t of ['omax_messages', 'omax_conversations', 'omax_saved_words', 'omax_progress', 'omax_recent', 'omax_account_state']) {
    await rest('/rest/v1/' + t + '?user_id=eq.' + UID, { method: 'DELETE', tok });
  }
}
function session(s, uid) { s.setItem(AUTH, JSON.stringify({ access_token: ACCESS, user: { id: uid, user_metadata: { display_name: 'Omar' } } })); }

(async () => {
  const out = [];
  const check = (n, ok, x) => out.push([n, ok ? 'PASS' : 'FAIL', x || '']);
  await wipe(ACCESS);

  // ---- device A: seed local data and push ----
  session(store, UID);
  await new Promise(r => setTimeout(r, 1500)); // let the sign-in pull settle before seeding
  const stateA = {
    theme: 'dark', lang: 'ar', dialect: 'eg',
    favorites: ['closure', 'promise'], learned: ['closure'], recent: ['promise', 'closure'],
    speechRate: 1.25, displayName: 'Omar', namePromptSeen: true, defSize: 'l', pronounce: false,
    rainOn: true, rainSpeed: 2, rainOpacity: 0.3, rainBlur: 2, rainDensity: 1.5, rainColor: 'cyan', readingHold: 400
  };
  store.setItem(STORE, JSON.stringify(stateA));
  store.setItem(CHAT, JSON.stringify([{ id: 'c1', title: 'Recursion', updatedAt: Date.now(),
    messages: [{ role: 'user', content: 'what is recursion?' }, { role: 'assistant', content: 'A function calling itself.' }] }]));

  check('push returns true', (await sync.push()) === true);
  check('2 saved words on server', (await rest('/rest/v1/omax_saved_words?select=term_slug')).length === 2);
  const prog = await rest('/rest/v1/omax_progress?select=term_slug,learned');
  check('1 progress row learned', prog.length === 1 && prog[0].learned === true, JSON.stringify(prog));
  check('2 recent rows', (await rest('/rest/v1/omax_recent?select=term_slug')).length === 2);
  const st = await rest('/rest/v1/omax_account_state?select=state');
  check('account state has lang ar + theme dark', st.length === 1 && st[0].state.lang === 'ar' && st[0].state.theme === 'dark');
  const prof = await rest('/rest/v1/omax_profiles?select=display_name');
  check('profile display_name = Omar', prof[0] && prof[0].display_name === 'Omar', JSON.stringify(prof));
  const conv = await rest('/rest/v1/omax_conversations?select=local_id,title');
  check('1 conversation', conv.length === 1 && conv[0].title === 'Recursion');
  const msgs = await rest('/rest/v1/omax_messages?select=role,body&order=created_at.asc');
  check('2 messages with right roles', msgs.length === 2 && msgs[0].role === 'user' && msgs[1].role === 'assistant');

  // ---- device B: fresh install, only the session ----
  const b = new FakeStorage();
  globalThis.localStorage = b;
  session(b, UID);
  check('pull reports change', (await sync.pull()) === true);
  const sb = JSON.parse(b.getItem(STORE) || '{}');
  const cb = JSON.parse(b.getItem(CHAT) || '[]');
  check('favorites restored', JSON.stringify((sb.favorites || []).sort()) === JSON.stringify(['closure', 'promise']), JSON.stringify(sb.favorites));
  check('learned restored', JSON.stringify(sb.learned) === JSON.stringify(['closure']));
  check('recent restored', (sb.recent || []).length === 2, JSON.stringify(sb.recent));
  check('display name restored', sb.displayName === 'Omar');
  check('settings restored (theme/lang/speech)', sb.theme === 'dark' && sb.lang === 'ar' && sb.speechRate === 1.25);
  check('chat restored', cb.length === 1 && cb[0].messages.length === 2 && cb[0].title === 'Recursion');

  // ---- device A unsaves a word; device B must lose it ----
  globalThis.localStorage = store;
  const sa = JSON.parse(store.getItem(STORE));
  sa.favorites = ['closure'];
  store.setItem(STORE, JSON.stringify(sa));
  check('removal pushed', (await sync.push()) === true);
  const b2 = new FakeStorage(); globalThis.localStorage = b2; session(b2, UID);
  await sync.pull();
  check('unsaved word does not come back', JSON.stringify(JSON.parse(b2.getItem(STORE)).favorites) === JSON.stringify(['closure']));

  // ---- device A re-saves it; a new device must see it again ----
  globalThis.localStorage = store;
  const sa2 = JSON.parse(store.getItem(STORE));
  sa2.favorites = ['closure', 'promise'];
  store.setItem(STORE, JSON.stringify(sa2));
  await new Promise(r => setTimeout(r, 1200));
  await sync.push();
  const b3 = new FakeStorage(); globalThis.localStorage = b3; session(b3, UID);
  await sync.pull();
  const fav3 = (JSON.parse(b3.getItem(STORE)).favorites || []).sort();
  check('re-saved word comes back', JSON.stringify(fav3) === JSON.stringify(['closure', 'promise']), JSON.stringify(fav3));

  // ---- unlearn then re-learn ----
  globalThis.localStorage = store;
  const sa3 = JSON.parse(store.getItem(STORE)); sa3.learned = []; store.setItem(STORE, JSON.stringify(sa3));
  await new Promise(r => setTimeout(r, 1200)); await sync.push();
  const b4 = new FakeStorage(); globalThis.localStorage = b4; session(b4, UID); await sync.pull();
  check('unlearned term removed', (JSON.parse(b4.getItem(STORE)).learned || []).length === 0);
  globalThis.localStorage = store;
  const sa4 = JSON.parse(store.getItem(STORE)); sa4.learned = ['closure']; store.setItem(STORE, JSON.stringify(sa4));
  await new Promise(r => setTimeout(r, 1200)); await sync.push();
  const b5 = new FakeStorage(); globalThis.localStorage = b5; session(b5, UID); await sync.pull();
  check('re-learned term returns', JSON.stringify(JSON.parse(b5.getItem(STORE)).learned) === JSON.stringify(['closure']));

  // ---- deleting a conversation removes it from the account and from other devices ----
  globalThis.localStorage = store;
  store.setItem(CHAT, JSON.stringify([]));
  await new Promise(r => setTimeout(r, 1200));
  await sync.push();
  const srv = await rest('/rest/v1/omax_conversations?select=local_id,deleted_at');
  check('conversation marked deleted on server', srv.length === 1 && srv[0].deleted_at !== null, JSON.stringify(srv));
  const b6 = new FakeStorage(); globalThis.localStorage = b6; session(b6, UID);
  await sync.pull();
  check('deleted conversation not restored on a fresh device', JSON.parse(b6.getItem(CHAT) || '[]').length === 0);
  const b7 = new FakeStorage(); globalThis.localStorage = b7;
  b7.setItem(CHAT, JSON.stringify([{ id: 'c1', title: 'Recursion', updatedAt: Date.now(), messages: [{ role: 'user', content: 'x' }] }]));
  session(b7, UID);
  await sync.pull();
  check('deleted conversation removed from a device that still had it', JSON.parse(b7.getItem(CHAT) || '[]').length === 0, b7.getItem(CHAT));

  for (const r of out) console.log(r[1].padEnd(5), r[0], r[2] ? '| ' + r[2] : '');
  console.log(out.some(r => r[1] === 'FAIL') ? '\nSOME FAILED' : '\nALL PASS');
})();
