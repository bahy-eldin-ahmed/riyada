/* مكتب ريادة — المحرك المشترك: بحث، نماذج تفاعلية، عملاء */
(function () {
  'use strict';

  var K_CLIENTS = 'riyada.clients.v1';
  var K_DOC = 'riyada.doc.';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function loadClients() {
    try { var raw = localStorage.getItem(K_CLIENTS); return raw ? JSON.parse(raw) : []; }
    catch (e) { return []; }
  }
  function saveClients(list) {
    try { localStorage.setItem(K_CLIENTS, JSON.stringify(list)); } catch (e) { toast('المتصفح منع الحفظ المحلي'); }
  }
  function loadDoc(id) {
    try { var raw = localStorage.getItem(K_DOC + id); return raw ? JSON.parse(raw) : {}; }
    catch (e) { return {}; }
  }
  function saveDoc(id, obj) {
    try { localStorage.setItem(K_DOC + id, JSON.stringify(obj)); } catch (e) {}
  }
  function clearDoc(id) { try { localStorage.removeItem(K_DOC + id); } catch (e) {} }

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3800);
  }

  function printDoc() {
    toast('في نافذة الطباعة اختر «حفظ كملف PDF» لتحميل نسخة PDF');
    setTimeout(function () { window.print(); }, 650);
  }

  /* ---------------- home page search ---------------- */
  function initIndex() {
    var input = $('#search');
    if (!input) return;
    try {
      var qp = new URLSearchParams(location.search).get('q');
      if (qp) input.value = qp;
    } catch (e) { }
    var cards = $$('[data-card]');
    var sections = $$('[data-section]');
    var emptyEl = $('#noResults');
    var hint = $('#searchhint');
    var total = cards.length;

    function norm(s) {
      return String(s || '')
        .replace(/[\u064B-\u0652\u0640]/g, '')
        .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
        .replace(/\s+/g, ' ').trim().toLowerCase();
    }
    var hay = cards.map(function (c) { return norm(c.getAttribute('data-card')); });

    function run() {
      var q = norm(input.value);
      var shown = 0;
      cards.forEach(function (c, i) {
        var ok = !q || hay[i].indexOf(q) !== -1;
        c.hidden = !ok;
        if (ok) shown++;
      });
      sections.forEach(function (sec) {
        var any = $$('[data-card]', sec).some(function (c) { return !c.hidden; });
        sec.hidden = !any;
      });
      if (emptyEl) emptyEl.hidden = shown !== 0;
      if (hint) hint.textContent = q ? (shown + ' من ' + total + ' نموذج') : (total + ' نموذجًا في ' + sections.length + ' أقسام');
    }
    input.addEventListener('input', run);
    input.addEventListener('search', run);
    run();
    if (window.matchMedia('(max-width:760px)').matches && input.value === '') {
      input.setAttribute('autocomplete', 'off');
    }
  }

  /* ---------------- template page ---------------- */
  function initTemplate() {
    var body = document.body;
    var id = body.getAttribute('data-tpl');
    if (!id) return;
    var t = (window.TEMPLATES || []).filter(function (x) { return x.id === id; })[0];
    var docEl = $('#doc'), panelEl = $('#formPanel');
    if (!t) { if (docEl) docEl.innerHTML = '<p>النموذج غير موجود.</p>'; return; }

    document.title = t.title + ' — مكتب ريادة';
    var crumb = $('#crumbTitle'); if (crumb) crumb.textContent = t.title;

    var fields = t.fields || [];
    var state = loadDoc(id);
    var byKey = {};
    fields.forEach(function (f) { byKey[f.k] = f; });

    /* ---- build document ---- */
    var html = t.body.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, function (m, k) {
      var f = byKey[k] || { label: k };
      var block = f.type === 'textarea' ? ' block' : '';
      return '<span class="fld' + block + '" data-k="' + k + '" data-ph="' + esc(f.label || k) + '"></span>';
    });
    docEl.innerHTML = '<p class="doc-note">نموذج استرشادي، يُراجع مع محامٍ قبل الاستخدام.</p>' + html;

    /* ---- build form ---- */
    var groups = [];
    fields.forEach(function (f) {
      var g = f.group || 'بيانات النموذج';
      if (groups.indexOf(g) === -1) groups.push(g);
    });

    var clients = loadClients();
    var formHtml = '';
    formHtml += '<div class="panel-head"><h2>بيانات النموذج</h2>' +
      '<div class="actions no-print">' +
      '<button class="btn gold" type="button" id="btnPrint">طباعة</button>' +
      '<button class="btn" type="button" id="btnPdf">تحميل PDF</button>' +
      '<button class="btn ghost" type="button" id="btnToggle">إخفاء البيانات</button>' +
      '<button class="btn ghost" type="button" id="btnClear">مسح البيانات</button>' +
      '</div></div>' +
      '<p class="panel-sub">اكتب في الخانات، والنص يتحدث في مكانه في العقد. البيانات تُحفظ في هذا المتصفح فقط.</p>';

    (t.parties || []).forEach(function (p) {
      var opts = '<option value="">— اختر عميلًا —</option>';
      clients.forEach(function (c) {
        opts += '<option value="' + esc(c.id) + '">' + esc(c.name) + (c.capacity ? ' — ' + esc(c.capacity) : '') + '</option>';
      });
      formHtml += '<div class="partybar"><span class="lab">' + esc(p.label) + '</span>' +
        '<select data-party="' + esc(p.key) + '">' + opts + '</select>' +
        '<span class="hint">تعبئة تلقائية من قائمة العملاء</span></div>';
    });

    groups.forEach(function (g) {
      formHtml += '<fieldset class="group"><legend>' + esc(g) + '</legend><div class="fields">';
      fields.filter(function (f) { return (f.group || 'بيانات النموذج') === g; }).forEach(function (f) {
        var val = state[f.k] != null ? state[f.k] : '';
        var wide = f.wide ? ' wide' : '';
        formHtml += '<div class="field' + wide + '"><label for="f_' + f.k + '">' + esc(f.label) + '</label>';
        if (f.type === 'textarea') {
          formHtml += '<textarea id="f_' + f.k + '" data-k="' + f.k + '" placeholder="' + esc(f.ph || '') + '">' + esc(val) + '</textarea>';
        } else if (f.type === 'select') {
          formHtml += '<select id="f_' + f.k + '" data-k="' + f.k + '">';
          (f.options || []).forEach(function (o) {
            formHtml += '<option value="' + esc(o) + '"' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>';
          });
          formHtml += '</select>';
        } else {
          formHtml += '<input id="f_' + f.k + '" data-k="' + f.k + '" type="' + (f.type || 'text') + '" placeholder="' + esc(f.ph || '') + '" value="' + esc(val) + '">';
        }
        formHtml += '</div>';
      });
      formHtml += '</div></fieldset>';
    });
    panelEl.innerHTML = formHtml;

    /* ---- fill document spans ---- */
    function paint(k) {
      var v = state[k];
      $$('.fld[data-k="' + k + '"]', docEl).forEach(function (sp) {
        var txt = (v == null ? '' : String(v)).trim();
        sp.textContent = txt || sp.getAttribute('data-ph');
        sp.classList.toggle('empty', !txt);
      });
    }
    fields.forEach(function (f) { paint(f.k); });

    /* ---- inputs ---- */
    var saveTimer = null;
    function persist() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { saveDoc(id, state); }, 250);
    }
    $$('[data-k]', panelEl).forEach(function (el) {
      var ev = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(ev, function () {
        state[el.getAttribute('data-k')] = el.value;
        paint(el.getAttribute('data-k'));
        persist();
      });
    });

    /* ---- parties auto-fill ---- */
    $$('[data-party]', panelEl).forEach(function (sel) {
      var party = (t.parties || []).filter(function (p) { return p.key === sel.getAttribute('data-party'); })[0];
      if (!party) return;
      sel.addEventListener('change', function () {
        var c = loadClients().filter(function (x) { return x.id === sel.value; })[0];
        if (!c) return;
        Object.keys(party.map || {}).forEach(function (ck) {
          var fk = party.map[ck];
          if (!fk || !(fk in byKey)) return;
          var v = c[ck] || '';
          state[fk] = v;
          var input = $('#f_' + fk, panelEl);
          if (input) input.value = v;
          paint(fk);
        });
        persist();
        toast('تمت تعبئة بيانات ' + c.name);
      });
    });

    /* ---- buttons ---- */
    var bt = $('#btnToggle');
    if (bt) {
      bt.addEventListener('click', function () {
        var collapsed = panelEl.classList.toggle('collapsed');
        bt.textContent = collapsed ? 'إظهار البيانات' : 'إخفاء البيانات';
      });
      if (location.hash === '#doc') {
        panelEl.classList.add('collapsed');
        bt.textContent = 'إظهار البيانات';
      }
    }

    var bp = $('#btnPrint'), bpdf = $('#btnPdf'), bc = $('#btnClear');
    if (bp) bp.addEventListener('click', function () { window.print(); });
    if (bpdf) bpdf.addEventListener('click', function () { window.print(); });
    if (bpdf) bpdf.addEventListener('click', printDoc);
    if (bc) bc.addEventListener('click', function () {
      if (!confirm('مسح البيانات المحفوظة لهذا النموذج؟')) return;
      state = {}; clearDoc(id);
      $$('[data-k]', panelEl).forEach(function (el) { el.value = ''; });
      fields.forEach(function (f) { paint(f.k); });
      toast('تم مسح البيانات');
    });
  }

  /* ---------------- clients page ---------------- */
  function initClients() {
    var app = $('#clientsApp');
    if (!app) return;
    var list = loadClients();
    var q = '';

    function render() {
      var term = q.replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
      var rows = list.filter(function (c) {
        if (!term) return true;
        var hay = [c.name, c.capacity, c.nid, c.address, c.phone, c.email, c.notes].join(' ').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
        return hay.indexOf(term) !== -1;
      });
      var wrap = $('#clientsList');
      if (!rows.length) {
        wrap.innerHTML = '<div class="empty-state">' + (list.length ? 'لا يوجد عميل مطابق للبحث.' : 'لا يوجد عملاء بعد. اضغط «عميل جديد» لإضافة أول عميل.') + '</div>';
        $('#clientsCount').textContent = list.length ? (rows.length + ' من ' + list.length) : '0';
        return;
      }
      $('#clientsCount').textContent = rows.length + (rows.length !== list.length ? ' من ' + list.length : '');
      wrap.innerHTML = rows.map(function (c) {
        return '<article class="client-card">' +
          '<h3 class="nm">' + esc(c.name) + '</h3>' +
          '<p class="cap">' + esc(c.capacity || '—') + '</p>' +
          '<dl>' +
          (c.nid ? '<dt>الرقم القومي</dt><dd>' + esc(c.nid) + '</dd>' : '') +
          (c.address ? '<dt>العنوان</dt><dd>' + esc(c.address) + '</dd>' : '') +
          (c.phone ? '<dt>التليفون</dt><dd>' + esc(c.phone) + '</dd>' : '') +
          (c.email ? '<dt>الإيميل</dt><dd>' + esc(c.email) + '</dd>' : '') +
          (c.notes ? '<dt>ملاحظات</dt><dd>' + esc(c.notes) + '</dd>' : '') +
          '</dl>' +
          '<div class="row no-print">' +
          '<button class="btn ghost small" data-edit="' + esc(c.id) + '">تعديل</button>' +
          '<button class="btn ghost small" data-print="' + esc(c.id) + '">طباعة</button>' +
          '<button class="btn ghost small" data-del="' + esc(c.id) + '">حذف</button>' +
          '</div></article>';
      }).join('');
    }

    function openModal(client) {
      var m = $('#clientModal');
      m.classList.add('open');
      $('#modalTitle').textContent = client ? 'تعديل بيانات عميل' : 'عميل جديد';
      ['name', 'capacity', 'nid', 'address', 'phone', 'email', 'notes'].forEach(function (k) {
        $('#cf_' + k).value = client && client[k] ? client[k] : '';
      });
      $('#clientForm').dataset.id = client ? client.id : '';
      setTimeout(function () { $('#cf_name').focus(); }, 60);
    }
    function closeModal() { $('#clientModal').classList.remove('open'); }

    $('#btnNew').addEventListener('click', function () { openModal(null); });
    $('#btnCancel').addEventListener('click', closeModal);
    $('#clientModal').addEventListener('click', function (e) { if (e.target.id === 'clientModal') closeModal(); });

    $('#clientForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var id = this.dataset.id;
      var data = {};
      ['name', 'capacity', 'nid', 'address', 'phone', 'email', 'notes'].forEach(function (k) {
        data[k] = $('#cf_' + k).value.trim();
      });
      if (!data.name) { toast('اسم العميل مطلوب'); return; }
      if (id) {
        list = list.map(function (c) { return c.id === id ? Object.assign({}, c, data) : c; });
      } else {
        data.id = uid(); data.ts = Date.now(); list.push(data);
      }
      saveClients(list); closeModal(); render(); toast('تم الحفظ');
    });

    $('#clientsList').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var edit = b.getAttribute('data-edit'), del = b.getAttribute('data-del'), pr = b.getAttribute('data-print');
      if (edit) {
        var c = list.filter(function (x) { return x.id === edit; })[0];
        if (c) openModal(c);
      } else if (del) {
        var cc = list.filter(function (x) { return x.id === del; })[0];
        if (cc && confirm('حذف العميل «' + cc.name + '»؟')) {
          list = list.filter(function (x) { return x.id !== del; });
          saveClients(list); render(); toast('تم الحذف');
        }
      } else if (pr) {
        printOne(pr);
      }
    });

    function printOne(cid) {
      var c = list.filter(function (x) { return x.id === cid; })[0];
      if (!c) return;
      var w = window.open('', '_blank');
      if (!w) { toast('المتصفح منع فتح نافذة الطباعة'); return; }
      var rows = [['الاسم', c.name], ['الصفة', c.capacity], ['الرقم القومي', c.nid], ['العنوان', c.address], ['التليفون', c.phone], ['الإيميل', c.email], ['ملاحظات', c.notes]]
        .filter(function (r) { return r[1]; })
        .map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('');
      w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(c.name) + '</title>' +
        '<style>body{font-family:serif;padding:28px;color:#111}h1{font-size:20px;border-bottom:2px solid #C8A24A;padding-bottom:8px}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border:1px solid #ccc;padding:9px;text-align:right;font-size:14px;vertical-align:top}th{background:#f4f1e6;width:28%;font-weight:600}</style>' +
        '</head><body><h1>مكتب ريادة — بيانات عميل</h1><table>' + rows + '</table></body></html>');
      w.document.close(); w.focus(); setTimeout(function () { w.print(); }, 300);
    }

    $('#btnExport').addEventListener('click', function () {
      if (!list.length) { toast('لا يوجد عملاء للتصدير'); return; }
      var head = ['الاسم', 'الصفة', 'الرقم القومي', 'العنوان', 'التليفون', 'الإيميل', 'ملاحظات'];
      var lines = [head.join(',')].concat(list.map(function (c) {
        return [c.name, c.capacity, c.nid, c.address, c.phone, c.email, c.notes].map(function (v) {
          return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
        }).join(',');
      }));
      var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'عملاء-مكتب-ريادة.csv';
      document.body.appendChild(a); a.click(); a.remove();
      toast('تم تصدير ملف CSV');
    });

    $('#btnPrintAll').addEventListener('click', function () { window.print(); });

    var search = $('#clientSearch');
    search.addEventListener('input', function () { q = search.value.trim(); render(); });

    render();
  }

  /* ---------------- password gate ---------------- */
  function initGate() {
    var G = window.GATE || {};
    if (!G.enabled) { document.documentElement.classList.remove('locked'); return; }
    var KEY = 'riyada.gate.ok';
    function hash(s) {
      var x = 5381;
      for (var i = 0; i < s.length; i++) { x = ((x << 5) + x + s.charCodeAt(i)) | 0; }
      var n = x >>> 0, d = '0123456789abcdefghijklmnopqrstuvwxyz', out = '';
      if (!n) out = '0';
      while (n) { out = d.charAt(n % 36) + out; n = Math.floor(n / 36); }
      return 'g' + out;
    }
    var unlocked = false;
    try { unlocked = localStorage.getItem(KEY) === G.hash; } catch (e) { }
    if (unlocked) { document.documentElement.classList.remove('locked'); return; }

    var wrap = document.createElement('div');
    wrap.className = 'gate';
    wrap.innerHTML = '<div class="gate-box">' +
      '<div class="gate-mark">ر</div>' +
      '<h1>' + (G.label || 'مكتب ريادة') + '</h1>' +
      '<p class="gate-sub">الموقع محمي بكلمة سر. اكتب كلمة السر للدخول.</p>' +
      '<form id="gateForm" autocomplete="off">' +
      '<input id="gatePass" type="password" placeholder="كلمة السر" aria-label="كلمة السر">' +
      '<button class="btn gold" type="submit">دخول</button>' +
      '</form>' +
      '<p class="gate-err" id="gateErr" hidden>كلمة السر غير صحيحة. جرّب تاني.</p>' +
      '<p class="gate-hint">كلمة السر عند مكتب ريادة.</p>' +
      '</div>';
    document.body.appendChild(wrap);

    var input = wrap.querySelector('#gatePass');
    var err = wrap.querySelector('#gateErr');
    wrap.querySelector('#gateForm').addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (hash(input.value.trim()) === G.hash) {
        try { localStorage.setItem(KEY, G.hash); } catch (e) { }
        document.documentElement.classList.remove('locked');
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      } else {
        err.hidden = false;
        input.value = '';
        input.focus();
      }
    });
    setTimeout(function () { try { input.focus(); } catch (e) { } }, 80);
  }

  function initNav() {
    var btn = document.getElementById('navToggle');
    var nav = document.getElementById('mainnav');
    if (!btn || !nav) return;
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') nav.classList.remove('open');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initGate();
    initNav();
    initIndex();
    initTemplate();
    initClients();
  });
})();
