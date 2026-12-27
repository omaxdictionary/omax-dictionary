/* OMAX Dictionary account sync.
 * Local-first: the app keeps writing localStorage exactly as before.
 * This module merges the account's server copy in on boot / sign-in and
 * pushes local changes in the background. Nothing here changes app behaviour
 * when there is no session or no network.
 */
(function (global) {
  'use strict';

  var URL = 'https://biwcwwxsauineaowreot.supabase.co';
  var KEY = 'sb_publishable_qDAFSNM5vXuEFEh6ma7Xaw_Se8DCQQu';
  var AUTH = 'sb-biwcwwxsauineaowreot-auth-token';
  var STORE = 'omar-dev-dict-v1';
  var CHAT = 'omax:conversations:v1';
  var DEV = 'omax-device-id';
  var META = 'omax:sync-meta:v1';
  var OWNER = 'omax:sync-owner:v1';
  var RELOADED = 'omax:sync-reloaded';
  var SETTING_KEYS = ['theme', 'lang', 'dialect', 'speechRate', 'displayName', 'namePromptSeen',
    'defSize', 'pronounce', 'rainOn', 'rainSpeed', 'rainOpacity', 'rainBlur', 'rainDensity',
    'rainColor', 'readingHold'];

  var origSet = null, origGet = null;
  var syncing = false, pushTimer = null, pushRetry = null, started = false;

  function ls() { return global.localStorage; }
  function rawGet(k) { try { return origGet ? origGet.call(ls(), k) : ls().getItem(k); } catch (e) { return null; } }
  function rawSet(k, v) { try { if (origSet) origSet.call(ls(), k, v); else ls().setItem(k, v); } catch (e) {} }
  function rawDel(k) { try { ls().removeItem(k); } catch (e) {} }
  function jget(k, d) {
    try { var v = rawGet(k); if (!v) return d; var o = JSON.parse(v); return (o === null || o === undefined) ? d : o; }
    catch (e) { return d; }
  }
  function jset(k, o) { try { rawSet(k, JSON.stringify(o)); } catch (e) {} }

  function deviceId() {
    var d = rawGet(DEV);
    if (!d) { d = 'web-' + Math.random().toString(36).slice(2, 10); rawSet(DEV, d); }
    return d;
  }

  function session() {
    var s = jget(AUTH, null);
    if (!s || typeof s !== 'object') return null;
    var cur = s.currentSession || s.session || s;
    var tok = cur.access_token || s.access_token;
    var user = cur.user || s.user || {};
    if (!tok || !user || !user.id) return null;
    return { tok: tok, uid: user.id, user: user };
  }

  function api(path, opt) {
    opt = opt || {};
    var headers = { 'apikey': KEY, 'Authorization': 'Bearer ' + opt.tok, 'Content-Type': 'application/json' };
    if (opt.prefer) headers['Prefer'] = opt.prefer;
    var init = { method: opt.method || 'GET', headers: headers };
    if (opt.body !== undefined) init.body = JSON.stringify(opt.body);
    return fetch(URL + path, init).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) throw new Error(path + ' -> ' + r.status + ' ' + t.slice(0, 180));
        if (!t) return null;
        try { return JSON.parse(t); } catch (e) { return t; }
      });
    });
  }

  /* ---------- local shapes ---------- */

  function readState() {
    var s = jget(STORE, null);
    return (s && typeof s === 'object') ? s : null;
  }
  function writeState(s) { jset(STORE, s); }

  function readChat() {
    var c = jget(CHAT, null);
    return Array.isArray(c) ? c : null;
  }
  function writeChat(c) { jset(CHAT, c); }

  function settingsOf(state) {
    var out = {};
    SETTING_KEYS.forEach(function (k) { if (state[k] !== undefined) out[k] = state[k]; });
    return out;
  }
  function hash(o) { try { return JSON.stringify(o); } catch (e) { return ''; } }

  /* ---------- pull ---------- */

  function pullRemote(s) {
    var b = '/rest/v1/';
    var req = function (p) { return api(p, { tok: s.tok }); };
    return Promise.all([
      req(b + 'omax_saved_words?select=term_slug,saved_at,removed_at'),
      req(b + 'omax_progress?select=term_slug,learned,review_count,learned_at,last_reviewed_at,removed_at'),
      req(b + 'omax_recent?select=term_slug,viewed_at&order=viewed_at.desc&limit=60'),
      req(b + 'omax_account_state?select=state,updated_at,reset_at'),
      req(b + 'omax_profiles?select=display_name'),
      req(b + 'omax_conversations?select=id,local_id,title,created_at,updated_at,deleted_at&order=updated_at.desc&limit=100'),
      req(b + 'omax_messages?select=conversation_id,local_id,role,body,created_at,deleted_at&order=created_at.asc&limit=2000')
    ]).then(function (r) {
      return {
        words: r[0] || [], progress: r[1] || [], recent: r[2] || [],
        state: (r[3] && r[3][0]) || null, profile: (r[4] && r[4][0]) || null,
        convs: r[5] || [], msgs: r[6] || []
      };
    });
  }

  function serverFavorites(remote) {
    var out = [];
    (remote.words || []).forEach(function (w) {
      if (w && w.term_slug && !w.removed_at) out.push(w.term_slug);
    });
    return out;
  }
  function removedSlugs(rows) {
    var out = {};
    (rows || []).forEach(function (w) { if (w && w.term_slug && w.removed_at) out[w.term_slug] = 1; });
    return out;
  }
  function serverLearned(remote) {
    var out = [];
    (remote.progress || []).forEach(function (p) {
      if (p && p.term_slug && p.learned && !p.removed_at) out.push(p.term_slug);
    });
    return out;
  }
  function union(a, b) {
    var seen = {}, out = [];
    (a || []).concat(b || []).forEach(function (x) {
      if (x && !seen[x]) { seen[x] = 1; out.push(x); }
    });
    return out;
  }
  function without(list, set) { return (list || []).filter(function (x) { return !set[x]; }); }

  function conversationsFromServer(remote) {
    var byConv = {};
    (remote.msgs || []).forEach(function (m) {
      if (!m || m.deleted_at) return;
      (byConv[m.conversation_id] = byConv[m.conversation_id] || []).push(m);
    });
    var out = [];
    (remote.convs || []).forEach(function (c) {
      if (!c || c.deleted_at) return;
      var id = c.local_id || c.id;
      var msgs = (byConv[c.id] || []).sort(function (a, b) {
        return String(a.created_at).localeCompare(String(b.created_at));
      }).map(function (m) {
        return { role: m.role === 'system' ? 'alert' : m.role, content: m.body || '' };
      });
      if (!msgs.length) return;
      out.push({
        id: id, title: c.title || 'New chat', messages: msgs,
        updatedAt: Date.parse(c.updated_at) || Date.now()
      });
    });
    return out;
  }

  /* Merge server copy into the local store. Never drops a locally saved word
   * unless the account itself recorded the removal. */
  function mergeLocal(remote, s) {
    var state = readState();
    var fresh = !state;
    if (fresh) state = {};
    var before = hash([state.favorites, state.learned, state.recent, settingsOf(state), state.displayName]);

    var goneFav = removedSlugs(remote.words);
    var goneProg = removedSlugs(remote.progress);

    var favs = without(state.favorites || [], goneFav);
    favs = union(favs, serverFavorites(remote));

    var learned = without(state.learned || [], goneProg);
    learned = union(learned, serverLearned(remote));

    var recent = (state.recent || []).slice();
    (remote.recent || []).forEach(function (r) {
      if (r && r.term_slug && recent.indexOf(r.term_slug) === -1) recent.push(r.term_slug);
    });
    recent = recent.slice(0, 12);

    var merged = {};
    for (var k in state) if (Object.prototype.hasOwnProperty.call(state, k)) merged[k] = state[k];

    if (fresh && remote.state && remote.state.state) {
      var st = remote.state.state || {};
      SETTING_KEYS.forEach(function (key) {
        if (st[key] !== undefined) merged[key] = st[key];
      });
    }

    merged.favorites = favs;
    merged.learned = learned;
    merged.recent = recent;

    var name = merged.displayName;
    if (!name) {
      name = (remote.profile && remote.profile.display_name) ||
        (remote.state && remote.state.state && remote.state.state.displayName) ||
        (s.user && s.user.user_metadata && s.user.user_metadata.display_name) || '';
    }
    if (name) merged.displayName = name;

    var after = hash([merged.favorites, merged.learned, merged.recent, settingsOf(merged), merged.displayName]);
    var changed = fresh || before !== after;
    if (changed) writeState(merged);

    var chat = readChat();
    var deleted = {};
    (remote.convs || []).forEach(function (c) {
      if (c && c.deleted_at) deleted[String(c.local_id || c.id)] = 1;
    });
    if (chat && chat.length) {
      /* A conversation deleted on another device is deleted here too. */
      var kept = chat.filter(function (c) { return !deleted[String(c.id)]; });
      if (kept.length !== chat.length) { writeChat(kept); changed = true; }
    } else {
      var convs = conversationsFromServer(remote);
      if (convs.length) { writeChat(convs); changed = true; }
    }
    return changed;
  }

  /* ---------- push ---------- */

  function currentRows(state) {
    var dev = deviceId();
    return {
      favorites: (state.favorites || []).slice(),
      learned: (state.learned || []).slice(),
      recent: (state.recent || []).slice(0, 12),
      settings: settingsOf(state),
      displayName: state.displayName || '',
      device: dev
    };
  }

  function pushAll(s) {
    var state = readState();
    if (!state) return Promise.resolve(false);
    var cur = currentRows(state);
    var meta = jget(META, null) || {};
    var owner = rawGet(OWNER) || s.uid;
    var now = new Date().toISOString();
    var jobs = [];

    var prevFav = meta.favorites || [];
    var prevLearned = meta.learned || [];
    var addFav = cur.favorites.filter(function (x) { return prevFav.indexOf(x) === -1; });
    var delFav = prevFav.filter(function (x) { return cur.favorites.indexOf(x) === -1; });
    var addLearned = cur.learned.filter(function (x) { return prevLearned.indexOf(x) === -1; });
    var delLearned = prevLearned.filter(function (x) { return cur.learned.indexOf(x) === -1; });

    if (addFav.length || delFav.length) {
      var wordRows = addFav.map(function (slug) {
        return { term_slug: slug, saved_at: now, owner: owner };
      }).concat(delFav.map(function (slug) {
        return { term_slug: slug, saved_at: now, removed_at: now, owner: owner };
      }));
      jobs.push(api('/rest/v1/rpc/omax_merge_saved_words', {
        method: 'POST', tok: s.tok, body: { p_rows: wordRows, p_device: cur.device }
      }));
    }

    if (addLearned.length || delLearned.length) {
      var progRows = addLearned.map(function (slug) {
        return { term_slug: slug, learned: true, review_count: 1, learned_at: now, last_reviewed_at: now, owner: owner };
      }).concat(delLearned.map(function (slug) {
        return { term_slug: slug, removed_at: now, owner: owner };
      }));
      jobs.push(api('/rest/v1/rpc/omax_merge_progress', {
        method: 'POST', tok: s.tok, body: { p_rows: progRows, p_device: cur.device }
      }));
    }

    if (hash(cur.recent) !== hash(meta.recent || [])) {
      var recentRows = cur.recent.map(function (slug, i) {
        return {
          user_id: s.uid, term_slug: slug, device_id: cur.device,
          viewed_at: new Date(Date.now() - i * 60000).toISOString()
        };
      });
      if (recentRows.length) {
        jobs.push(api('/rest/v1/omax_recent?on_conflict=user_id,term_slug', {
          method: 'POST', tok: s.tok, body: recentRows,
          prefer: 'resolution=merge-duplicates,return=minimal'
        }));
      }
    }

    if (hash(cur.settings) !== hash(meta.settings || {}) || hash(cur.displayName) !== hash(meta.displayName || '')) {
      var st = {};
      for (var k in cur.settings) if (Object.prototype.hasOwnProperty.call(cur.settings, k)) st[k] = cur.settings[k];
      st.displayName = cur.displayName;
      jobs.push(api('/rest/v1/omax_account_state?on_conflict=user_id', {
        method: 'POST', tok: s.tok,
        body: [{ user_id: s.uid, state: st, updated_at: now, device_id: cur.device }],
        prefer: 'resolution=merge-duplicates,return=minimal'
      }));
      if (cur.displayName) {
        jobs.push(api('/rest/v1/omax_profiles?user_id=eq.' + encodeURIComponent(s.uid), {
          method: 'PATCH', tok: s.tok, body: { display_name: cur.displayName },
          prefer: 'return=minimal'
        }));
      }
    }

    var chat = readChat() || [];
    var prevHashes = meta.chatHashes || {};
    var nowHashes = {};
    var changedConvs = [];
    chat.forEach(function (c) {
      var h = hash(c);
      nowHashes[String(c.id)] = h;
      if (prevHashes[String(c.id)] !== h) changedConvs.push(c);
    });
    var removedConvs = Object.keys(prevHashes).filter(function (id) {
      return !Object.prototype.hasOwnProperty.call(nowHashes, id);
    });
    if (changedConvs.length || removedConvs.length) {
      var convs = changedConvs.map(function (c) {
        var msgs = (c.messages || []).map(function (m, i) {
          return {
            local_id: String(i),
            role: m.role === 'alert' ? 'system' : (m.role || 'user'),
            body: typeof m.content === 'string' ? m.content : '',
            created_at: new Date((c.updatedAt || Date.now()) - ((c.messages || []).length - i) * 1000).toISOString()
          };
        });
        return {
          local_id: String(c.id),
          title: c.title || 'New chat',
          updated_at: new Date(c.updatedAt || Date.now()).toISOString(),
          owner: owner,
          messages: msgs
        };
      }).concat(removedConvs.map(function (id) {
        return { local_id: String(id), deleted_at: now, owner: owner, messages: [] };
      }));
      jobs.push(api('/rest/v1/rpc/omax_merge_conversations', {
        method: 'POST', tok: s.tok,
        body: { p_conversations: convs, p_messages: [], p_device: cur.device }
      }));
    }

    if (!jobs.length) return Promise.resolve(false);
    return Promise.all(jobs).then(function () {
      jset(META, {
        favorites: cur.favorites, learned: cur.learned, recent: cur.recent,
        settings: cur.settings, displayName: cur.displayName, chatHashes: nowHashes, at: now
      });
      return true;
    });
  }

  function schedulePush(delay) {
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      pushTimer = null;
      var s = session();
      if (!s || syncing) return;
      pushAll(s).catch(function () {
        if (pushRetry) clearTimeout(pushRetry);
        pushRetry = setTimeout(function () { pushRetry = null; schedulePush(0); }, 60000);
      });
    }, delay === undefined ? 1500 : delay);
  }

  /* ---------- account switching ---------- */

  function clearUserData() {
    var state = readState();
    if (state) {
      state.favorites = [];
      state.learned = [];
      state.recent = [];
      writeState(state);
    }
    rawDel(CHAT);
    rawDel(META);
  }

  function adoptAccount(s) {
    var owner = rawGet(OWNER);
    if (owner && owner !== s.uid) clearUserData();
    rawSet(OWNER, s.uid);
  }

  /* ---------- boot ---------- */

  var pullSeq = 0;
  function pullAndMerge(s) {
    var seq = ++pullSeq;
    return pullRemote(s).then(function (remote) {
      /* A newer pull (another account, another sign-in) supersedes this one:
       * never let a late response merge data that is no longer ours. */
      if (seq !== pullSeq) return false;
      var now = session();
      if (!now || now.uid !== s.uid) return false;
      return mergeLocal(remote, s);
    });
  }

  function reloadOnce() {
    try {
      if (global.sessionStorage && global.sessionStorage.getItem(RELOADED)) return false;
      global.sessionStorage.setItem(RELOADED, '1');
      global.location.reload();
      return true;
    } catch (e) { return false; }
  }

  function start() {
    if (started) return;
    started = true;
    try { origGet = ls().getItem; origSet = ls().setItem; } catch (e) { return; }

    /* Keep the app's own writes, but watch them so we can push, and hold them
     * back for the moment a merge is landing so an empty in-memory store
     * cannot overwrite data we just pulled. */
    try {
      ls().setItem = function (k, v) {
        if (syncing && k === STORE) return;
        origSet.call(ls(), k, v);
        if (k === STORE || k === CHAT) schedulePush();
        if (k === AUTH) onAuthWrite(v);
      };
      ls().removeItem = function (k) {
        ls().removeItem.__orig.call(ls(), k);
        if (k === AUTH) onAuthWrite(null);
      };
      ls().removeItem.__orig = global.Storage.prototype.removeItem;
    } catch (e) {}

    var s = session();
    if (s) {
      syncing = true;
      adoptAccount(s);
      pullAndMerge(s).then(function (changed) {
        if (changed) reloadOnce();
      }).catch(function () {}).then(function () {
        syncing = false;
        try { setTimeout(function () { global.sessionStorage.removeItem(RELOADED); }, 8000); } catch (e) {}
        schedulePush(2500);
      });
    }
  }

  var lastAuthSeen = null;
  function onAuthWrite(v) {
    var now = null;
    try { now = v ? JSON.parse(v) : null; } catch (e) { now = null; }
    var uid = now && ((now.user && now.user.id) || (now.currentSession && now.currentSession.user && now.currentSession.user.id));
    if (uid && uid !== lastAuthSeen) {
      lastAuthSeen = uid;
      var s = session();
      if (!s) return;
      syncing = true;
      adoptAccount(s);
      pullAndMerge(s).then(function (changed) {
        if (changed) reloadOnce();
      }).catch(function () {}).then(function () {
        syncing = false;
        schedulePush(1500);
      });
    } else if (!uid) {
      lastAuthSeen = null;
    }
  }

  var api_ = {
    pull: function () { var s = session(); return s ? pullAndMerge(s) : Promise.resolve(false); },
    push: function () { var s = session(); return s ? pushAll(s) : Promise.resolve(false); },
    session: session,
    deviceId: deviceId,
    start: start,
    _internals: { mergeLocal: mergeLocal, conversationsFromServer: conversationsFromServer, pushAll: pushAll, pullRemote: pullRemote, clearUserData: clearUserData, adoptAccount: adoptAccount }
  };

  global.__omaxSync = api_;
  if (typeof module !== 'undefined' && module.exports) module.exports = api_;

  /* Run as soon as the script loads: it is placed in <head> ahead of the app
   * bundle so the merge can land before the app reads its store. */
  try { if (global.localStorage) start(); } catch (e) {}
})(typeof window !== 'undefined' ? window : globalThis);
