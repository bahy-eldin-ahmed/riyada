/* مكتب ريادة — مزامنة مكتبة الملفات بين الأجهزة (Supabase Storage)
   الملفات تُخزَّن داخل مجلد المستخدم: <user-id>/<id>__<original-name>
   الوصول محمي بسياسات RLS على التخزين: كل مستخدم يرى مجلده فقط. */
(function () {
  'use strict';
  function C() { return window.SUPABASE || {}; }
  var LS = 'riyada.sync.session';
  var S = { access: '', refresh: '', email: '', uid: '' };

  try {
    var raw = localStorage.getItem(LS);
    if (raw) S = Object.assign(S, JSON.parse(raw));
  } catch (e) { }

  function save() {
    try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { }
  }

  function configured() { return !!(C().url && C().anonKey && C().bucket); }
  function isOn() { return !!(S.access && S.uid); }
  function userEmail() { return S.email; }
  function userId() { return S.uid; }
  function base() { return String(C().url || '').replace(/\/$/, ''); }

  function authHeaders(extra) {
    var h = {
      'apikey': C().anonKey,
      'Authorization': 'Bearer ' + (S.access || C().anonKey)
    };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    return h;
  }

  function jsonFetch(url, opts) {
    return fetch(url, opts).then(function (r) {
      return r.text().then(function (t) {
        var body = null;
        try { body = t ? JSON.parse(t) : null; } catch (e) { body = t; }
        if (!r.ok) {
          var msg = (body && (body.error_description || body.message || body.msg || body.error)) || ('خطأ ' + r.status);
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
      headers: { 'apikey': C().anonKey, 'Content-Type': 'application/json' },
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
    if (!S.refresh) return Promise.reject(new Error('انتهت الجلسة — سجّل الدخول من جديد'));
    return jsonFetch(base() + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { 'apikey': C().anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: S.refresh })
    }).then(function (d) {
      S.access = d.access_token; S.refresh = d.refresh_token || S.refresh; save();
      return S;
    });
  }

  function withAuth(fn) {
    return fn().catch(function (e) {
      var m = (e && e.message) || '';
      if (/jwt|token|expired|انتهت|401/i.test(m)) {
        return refreshToken().then(fn);
      }
      throw e;
    });
  }

  function signOut() {
    S = { access: '', refresh: '', email: '', uid: '' };
    save();
  }

  function safeName(name) {
    var n = String(name || 'file').slice(0, 120);
    try { return encodeURIComponent(n).replace(/%/g, '~'); } catch (e) { return 'file'; }
  }
  function remotePath(rec) {
    return S.uid + '/' + rec.id + '__' + safeName(rec.name);
  }

  function listRemote() {
    return withAuth(function () {
      return jsonFetch(base() + '/storage/v1/object/list/' + C().bucket, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ prefix: S.uid + '/', limit: 1000, sortBy: { column: 'name', order: 'asc' } })
      });
    });
  }

  function uploadOne(rec) {
    var path = remotePath(rec);
    return withAuth(function () {
      return fetch(base() + '/storage/v1/object/' + C().bucket + '/' + path.split('/').map(encodeURIComponent).join('/'), {
        method: 'POST',
        headers: authHeaders({
          'Content-Type': rec.type || 'application/octet-stream',
          'x-upsert': 'true',
          'cache-control': '3600'
        }),
        body: rec.blob
      }).then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('فشل الرفع ' + r.status)); });
      });
    });
  }

  function downloadOne(row) {
    var path = S.uid + '/' + row.name;
    return withAuth(function () {
      return fetch(base() + '/storage/v1/object/authenticated/' + C().bucket + '/' + path.split('/').map(encodeURIComponent).join('/'), {
        headers: authHeaders()
      }).then(function (r) {
        if (!r.ok) throw new Error('تعذر تنزيل الملف');
        return r.blob();
      });
    });
  }

  function pushAll(files) {
    if (!isOn()) return Promise.resolve();
    var pending = (files || []).filter(function (f) { return !f.synced; });
    var chain = Promise.resolve(), ok = 0, fail = 0;
    pending.forEach(function (f) {
      chain = chain.then(function () {
        return uploadOne(f).then(function () {
          ok++;
          return window.RiyadaStore.markSynced(f.id);
        }).catch(function () { fail++; });
      });
    });
    return chain.then(function () { return { ok: ok, fail: fail }; });
  }

  function pullAll() {
    if (!isOn()) return Promise.resolve(0);
    return listRemote().then(function (rows) {
      return window.RiyadaStore.all().then(function (local) {
        var have = {};
        local.forEach(function (f) { have[f.id] = true; });
        var chain = Promise.resolve(), added = 0;
        (rows || []).forEach(function (row) {
          if (!row || !row.name || /\/$/.test(row.name)) return;
          var parts = row.name.split('__');
          var id = parts[0];
          var name = parts.slice(1).join('__') || row.name;
          try { name = decodeURIComponent(name.replace(/~/g, '%')); } catch (e) { }
          if (!id || have[id]) return;
          chain = chain.then(function () {
            return downloadOne(row).then(function (blob) {
              added++;
              return window.RiyadaStore.put({
                id: id,
                name: name,
                type: (row.metadata && row.metadata.mimetype) || blob.type || '',
                size: (row.metadata && row.metadata.size) || blob.size || 0,
                ts: Date.parse(row.created_at || row.updated_at) || Date.now(),
                blob: blob,
                synced: true
              });
            }).catch(function () { });
          });
        });
        return chain.then(function () { return added; });
      });
    });
  }

  window.RiyadaSync = {
    configured: configured, isOn: isOn, userEmail: userEmail, userId: userId,
    signIn: signIn, signOut: signOut, pushAll: pushAll, pullAll: pullAll
  };
})();
