/* مكتب ريادة — مزامنة مكتبة الملفات بين الأجهزة (Supabase: تخزين + جدول بيانات) */
(function () {
  'use strict';
  var CFG = window.SUPABASE || null;
  var LS = 'riyada.sync.session';
  var S = { access: '', refresh: '', email: '', uid: '' };

  try {
    var raw = localStorage.getItem(LS);
    if (raw) S = Object.assign(S, JSON.parse(raw));
  } catch (e) { }

  function save() {
    try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { }
  }

  function configured() {
    return !!(CFG && CFG.url && CFG.anonKey);
  }
  function isOn() { return !!(S.access && S.uid); }
  function userEmail() { return S.email; }
  function userId() { return S.uid; }

  function base() { return CFG.url.replace(/\/$/, ''); }

  function authHeaders() {
    return {
      'apikey': CFG.anonKey,
      'Authorization': 'Bearer ' + (S.access || CFG.anonKey)
    };
  }

  function jsonFetch(url, opts) {
    return fetch(url, opts).then(function (r) {
      return r.text().then(function (t) {
        var body = null;
        try { body = t ? JSON.parse(t) : null; } catch (e) { body = t; }
        if (!r.ok) {
          var msg = (body && (body.error_description || body.msg || body.message || body.error)) || ('خطأ ' + r.status);
          throw new Error(msg);
        }
        return body;
      });
    });
  }

  function signIn(email, pass) {
    if (!configured()) return Promise.reject(new Error('المزامنة غير مهيّأة'));
    return jsonFetch(base() + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { 'apikey': CFG.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: pass })
    }).then(function (d) {
      S.access = d.access_token;
      S.refresh = d.refresh_token;
      S.email = (d.user && d.user.email) || email;
      S.uid = (d.user && d.user.id) || '';
      save();
      return S;
    });
  }

  function refreshToken() {
    if (!S.refresh) return Promise.reject(new Error('انتهت الجلسة'));
    return jsonFetch(base() + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { 'apikey': CFG.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: S.refresh })
    }).then(function (d) {
      S.access = d.access_token; S.refresh = d.refresh_token || S.refresh; save();
      return S;
    });
  }

  function withAuth(fn) {
    return fn().catch(function (e) {
      if (/jwt|token|expired|انتهت/i.test(e && e.message || '')) {
        return refreshToken().then(fn);
      }
      throw e;
    });
  }

  function signOut() {
    S = { access: '', refresh: '', email: '', uid: '' };
    save();
  }

  function listRemote() {
    return withAuth(function () {
      return jsonFetch(base() + '/rest/v1/office_files?select=*&order=created_at.desc', { headers: authHeaders() });
    });
  }

  function uploadOne(rec) {
    var path = S.uid + '/' + rec.id + '-' + (rec.name || 'file').replace(/[^\w\u0600-\u06FF.\-]+/g, '_');
    return withAuth(function () {
      return fetch(base() + '/storage/v1/object/' + CFG.bucket + '/' + encodeURI(path), {
        method: 'POST',
        headers: Object.assign({}, authHeaders(), {
          'Content-Type': rec.type || 'application/octet-stream',
          'x-upsert': 'true'
        }),
        body: rec.blob
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('فشل الرفع ' + r.status)); });
      });
    }).then(function () {
      return withAuth(function () {
        return jsonFetch(base() + '/rest/v1/office_files', {
          method: 'POST',
          headers: Object.assign({}, authHeaders(), {
            'Content-Type': 'application/json',
            'Prefer': 'resolution=merge-duplicates'
          }),
          body: JSON.stringify([{
            id: rec.id, name: rec.name, mime: rec.type || '', size: rec.size || 0,
            path: path, owner: S.uid
          }])
        });
      });
    });
  }

  function downloadOne(row) {
    return withAuth(function () {
      return fetch(base() + '/storage/v1/object/authenticated/' + CFG.bucket + '/' + encodeURI(row.path), {
        headers: authHeaders()
      }).then(function (r) {
        if (!r.ok) throw new Error('تعذر تنزيل ' + row.name);
        return r.blob();
      });
    });
  }

  /* public API */
  function pushAll(files) {
    if (!isOn()) return Promise.resolve();
    var pending = (files || []).filter(function (f) { return !f.synced; });
    var chain = Promise.resolve();
    pending.forEach(function (f) {
      chain = chain.then(function () {
        return uploadOne(f).then(function () {
          f.synced = true;
          return window.RiyadaStore ? window.RiyadaStore.markSynced(f.id) : null;
        }).catch(function () { });
      });
    });
    return chain;
  }

  function pullAll() {
    if (!isOn()) return Promise.resolve();
    return listRemote().then(function (rows) {
      return window.RiyadaStore.all().then(function (local) {
        var have = {};
        local.forEach(function (f) { have[f.id] = true; });
        var chain = Promise.resolve();
        (rows || []).forEach(function (row) {
          if (have[row.id]) return;
          chain = chain.then(function () {
            return downloadOne(row).then(function (blob) {
              return window.RiyadaStore.put({
                id: row.id, name: row.name, type: row.mime || blob.type, size: row.size || blob.size,
                ts: Date.parse(row.created_at) || Date.now(), blob: blob, synced: true
              });
            }).catch(function () { });
          });
        });
        return chain;
      });
    });
  }

  window.RiyadaSync = {
    configured: configured, isOn: isOn, userEmail: userEmail, userId: userId,
    signIn: signIn, signOut: signOut, pushAll: pushAll, pullAll: pullAll
  };
})();
