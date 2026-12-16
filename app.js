/* مكتب ريادة — التطبيق: مكتبة الملفات، العارض، أدوات التحويل */
(function () {
  'use strict';

  var DB_NAME = 'riyada-files', DB_VER = 1, STORE = 'files';
  var db = null;

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (db) return resolve(db);
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function () {
        var d = req.result;
        if (!d.objectStoreNames.contains(STORE)) {
          var s = d.createObjectStore(STORE, { keyPath: 'id' });
          s.createIndex('ts', 'ts');
        }
      };
      req.onsuccess = function () { db = req.result; resolve(db); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function tx(mode) {
    return openDb().then(function (d) { return d.transaction(STORE, mode).objectStore(STORE); });
  }

  function idbPut(rec) {
    return tx('readwrite').then(function (st) {
      return new Promise(function (res, rej) {
        var r = st.put(rec);
        r.onsuccess = function () { res(rec); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function idbAll() {
    return tx('readonly').then(function (st) {
      return new Promise(function (res, rej) {
        var r = st.getAll();
        r.onsuccess = function () { res(r.result || []); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function idbGet(id) {
    return tx('readonly').then(function (st) {
      return new Promise(function (res, rej) {
        var r = st.get(id);
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }
  function idbDel(id) {
    return tx('readwrite').then(function (st) {
      return new Promise(function (res, rej) {
        var r = st.delete(id);
        r.onsuccess = function () { res(); };
        r.onerror = function () { rej(r.error); };
      });
    });
  }

  function uid() { return 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  function fmtSize(n) {
    if (!n && n !== 0) return '';
    if (n < 1024) return n + ' بايت';
    if (n < 1048576) return (n / 1024).toFixed(0) + ' كيلوبايت';
    return (n / 1048576).toFixed(1) + ' ميجابايت';
  }
  function fmtDate(ts) {
    try {
      return new Date(ts).toLocaleString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }
  function extOf(name) {
    var m = /\.([a-z0-9]+)$/i.exec(name || '');
    return m ? m[1].toLowerCase() : '';
  }
  function kindOf(name, mime) {
    var e = extOf(name), m = (mime || '').toLowerCase();
    if (m === 'application/pdf' || e === 'pdf') return 'pdf';
    if (/^image\//.test(m) || /^(jpg|jpeg|png|webp|gif|bmp|heic)$/.test(e)) return 'img';
    if (/wordprocessingml|^doc$|^docx$/.test(m + e) || e === 'docx' || e === 'doc') return 'doc';
    if (/spreadsheet|excel/.test(m) || e === 'xlsx' || e === 'xls' || e === 'csv') return 'sheet';
    if (/^text\/|json/.test(m) || /^(txt|md|json|csv|log)$/.test(e)) return 'text';
    return 'other';
  }
  var ICONS = { pdf: '📄', img: '🖼️', doc: '📝', sheet: '📊', text: '🗒️', other: '📎' };

  function toast(msg, ms) {
    var el = document.getElementById('appToast');
    if (!el) { el = document.createElement('div'); el.id = 'appToast'; el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, ms || 3200);
  }

  /* ------------------------------------------------------------------ state */
  var FILES = [];
  var searchTerm = '';

  function refresh() {
    return idbAll().then(function (rows) {
      rows.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      FILES = rows;
      renderLib();
      updateStorage();
    });
  }

  function renderLib() {
    var grid = document.getElementById('libGrid');
    var empty = document.getElementById('libEmpty');
    if (!grid) return;
    var term = searchTerm.toLowerCase();
    var rows = FILES.filter(function (f) { return !term || (f.name || '').toLowerCase().indexOf(term) !== -1; });
    if (!rows.length) {
      grid.innerHTML = '';
      empty.hidden = FILES.length !== 0;
      empty.textContent = FILES.length ? 'لا يوجد ملف مطابق للبحث.' : 'مكتبة الملفات فاضية. ارفع أول ملف.';
      return;
    }
    empty.hidden = true;
    grid.innerHTML = rows.map(function (f) {
      var k = kindOf(f.name, f.type);
      return '<article class="file-card" data-id="' + f.id + '">' +
        '<div class="fc-ico">' + (ICONS[k] || ICONS.other) + '<span class="fc-ext">' + (extOf(f.name) || 'ملف') + '</span></div>' +
        '<div class="fc-body">' +
        '<h3 class="fc-name" title="' + escapeAttr(f.name) + '">' + escapeHtml(f.name) + '</h3>' +
        '<p class="fc-meta">' + fmtSize(f.size) + ' · ' + fmtDate(f.ts) + (f.synced ? ' · <span class="synced">مُزامن</span>' : '') + '</p>' +
        '</div>' +
        '<div class="fc-actions">' +
        '<button class="btn small gold" data-act="open">فتح</button>' +
        '<button class="btn small ghost" data-act="print">طباعة</button>' +
        '<button class="btn small ghost" data-act="download">تحميل</button>' +
        '<button class="btn small ghost" data-act="del" title="حذف">حذف</button>' +
        '</div></article>';
    }).join('');
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function escapeAttr(s) { return escapeHtml(s); }

  /* ------------------------------------------------------------------ upload */
  function addFiles(fileList) {
    var arr = Array.prototype.slice.call(fileList || []);
    if (!arr.length) return Promise.resolve();
    var chain = Promise.resolve();
    arr.forEach(function (file) {
      chain = chain.then(function () {
        var rec = {
          id: uid(), name: file.name || ('ملف-' + Date.now()), type: file.type || '', size: file.size || 0,
          ts: Date.now(), blob: file, synced: false
        };
        return idbPut(rec);
      });
    });
    return chain.then(function () {
      toast('تمت إضافة ' + arr.length + ' ملف إلى المكتبة');
      return refresh();
    }).then(function () {
      if (window.RiyadaSync && window.RiyadaSync.isOn && window.RiyadaSync.isOn()) {
        window.RiyadaSync.pushAll(FILES).catch(function () {});
      }
    });
  }

  function saveBlob(name, blob, type) {
    return idbPut({ id: uid(), name: name, type: type || blob.type || '', size: blob.size || 0, ts: Date.now(), blob: blob, synced: false })
      .then(function () { return refresh(); });
  }

  /* ------------------------------------------------------------------ viewer */
  var V = { open: false, id: null, url: null, pdf: null, page: 1, pages: 0, scale: 1.2 };

  function openViewer(id) {
    idbGet(id).then(function (rec) {
      if (!rec) return;
      var el = document.getElementById('viewer');
      el.hidden = false;
      V.open = true; V.id = id;
      document.getElementById('vTitle').textContent = rec.name;
      var stage = document.getElementById('vStage');
      stage.innerHTML = '';
      if (V.url) { URL.revokeObjectURL(V.url); V.url = null; }
      if (V.pdf) { try { V.pdf.destroy(); } catch (e) { } V.pdf = null; }
      var k = kindOf(rec.name, rec.type);
      document.getElementById('vTools').innerHTML = '';

      if (k === 'pdf') return renderPdf(rec, stage);
      if (k === 'img') {
        V.url = URL.createObjectURL(rec.blob);
        stage.innerHTML = '<div class="v-img"><img src="' + V.url + '" alt=""></div>';
        return;
      }
      if (k === 'doc') return renderDocx(rec, stage);
      if (k === 'text' || k === 'sheet') return renderText(rec, stage);
      stage.innerHTML = '<div class="v-fallback"><p>لا يمكن عرض هذا النوع داخل التطبيق، لكن يمكنك تحميله أو طباعته.</p><button class="btn gold" onclick="document.querySelector(\'[data-act=download]\')">تحميل</button></div>';
    });
  }

  function renderPdf(rec, stage) {
    if (!window.pdfjsLib) { stage.innerHTML = '<p class="v-err">تعذر تحميل عارض PDF.</p>'; return; }
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdf.worker.min.js';
    var fr = new FileReader();
    fr.onload = function () {
      var task = pdfjsLib.getDocument({ data: new Uint8Array(fr.result) });
      task.promise.then(function (pdf) {
        V.pdf = pdf; V.pages = pdf.numPages; V.page = 1; V.scale = 1.2;
        stage.innerHTML = '<div class="v-pages" id="vPages"></div>';
        var bar = document.getElementById('vTools');
        bar.innerHTML = '<button class="btn small ghost" data-vp="-">−</button>' +
          '<span class="v-zoom" id="vZoom">100%</span>' +
          '<button class="btn small ghost" data-vp="+">+</button>' +
          '<span class="v-count" id="vCount"></span>';
        renderPdfPages(pdf, document.getElementById('vPages'));
      }).catch(function (e) {
        stage.innerHTML = '<p class="v-err">تعذر فتح ملف PDF: ' + escapeHtml(e && e.message || '') + '</p>';
      });
    };
    fr.readAsArrayBuffer(rec.blob);
  }

  function renderPdfPages(pdf, wrap) {
    wrap.innerHTML = '';
    var count = document.getElementById('vCount');
    if (count) count.textContent = pdf.numPages + ' صفحة';
    var chain = Promise.resolve();
    for (var i = 1; i <= pdf.numPages; i++) {
      (function (n) {
        chain = chain.then(function () {
          return pdf.getPage(n).then(function (page) {
            var viewport = page.getViewport({ scale: V.scale * (window.devicePixelRatio || 1) > 2 ? 1.6 : 1.4 });
            var canvas = document.createElement('canvas');
            canvas.className = 'v-page';
            canvas.width = viewport.width; canvas.height = viewport.height;
            canvas.style.width = '100%';
            wrap.appendChild(canvas);
            return page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;
          });
        });
      })(i);
    }
    return chain;
  }

  function renderDocx(rec, stage) {
    if (!window.mammoth) { stage.innerHTML = '<p class="v-err">تعذر تحميل قارئ Word.</p>'; return; }
    var fr = new FileReader();
    fr.onload = function () {
      mammoth.convertToHtml({ arrayBuffer: fr.result }).then(function (r) {
        stage.innerHTML = '<article class="v-doc">' + r.value + '</article>';
      }).catch(function (e) {
        stage.innerHTML = '<p class="v-err">تعذر فتح ملف Word: ' + escapeHtml(e && e.message || '') + '</p>';
      });
    };
    fr.readAsArrayBuffer(rec.blob);
  }

  function renderText(rec, stage) {
    var fr = new FileReader();
    fr.onload = function () {
      stage.innerHTML = '<pre class="v-text">' + escapeHtml(fr.result) + '</pre>';
    };
    fr.readAsText(rec.blob);
  }

  function closeViewer() {
    document.getElementById('viewer').hidden = true;
    V.open = false;
    if (V.url) { URL.revokeObjectURL(V.url); V.url = null; }
    if (V.pdf) { try { V.pdf.destroy(); } catch (e) { } V.pdf = null; }
    document.getElementById('vStage').innerHTML = '';
    document.getElementById('vTools').innerHTML = '';
  }

  /* ------------------------------------------------------------------ print */
  function printRecord(rec) {
    var k = kindOf(rec.name, rec.type);
    if (k === 'pdf' || k === 'img') {
      var url = URL.createObjectURL(rec.blob);
      var frame = document.createElement('iframe');
      frame.style.cssText = 'position:fixed;left:-9999px;width:0;height:0;border:0';
      frame.src = url;
      frame.onload = function () {
        try {
          frame.contentWindow.focus();
          frame.contentWindow.print();
        } catch (e) {
          window.open(url, '_blank');
        }
        setTimeout(function () { URL.revokeObjectURL(url); frame.remove(); }, 60000);
      };
      document.body.appendChild(frame);
      return;
    }
    var html = '';
    var finish = function (inner) {
      html = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + escapeHtml(rec.name) + '</title>' +
        '<style>@page{size:A4;margin:18mm 16mm}body{font-family:"Noto Naskh Arabic","Times New Roman",serif;font-size:13pt;line-height:1.9;color:#111}' +
        'img{max-width:100%}table{border-collapse:collapse;width:100%}td,th{border:1px solid #bbb;padding:6px}' +
        'pre{white-space:pre-wrap;font-family:inherit}</style></head><body>' + inner + '</body></html>';
      var w = window.open('', '_blank');
      if (!w) { toast('المتصفح منع نافذة الطباعة'); return; }
      w.document.write(html); w.document.close(); w.focus();
      setTimeout(function () { w.print(); }, 400);
    };
    if (k === 'doc' && window.mammoth) {
      var fr = new FileReader();
      fr.onload = function () {
        mammoth.convertToHtml({ arrayBuffer: fr.result }).then(function (r) { finish(r.value); });
      };
      fr.readAsArrayBuffer(rec.blob);
      return;
    }
    if (k === 'text' || k === 'sheet') {
      var f2 = new FileReader();
      f2.onload = function () { finish('<pre>' + escapeHtml(f2.result) + '</pre>'); };
      f2.readAsText(rec.blob);
      return;
    }
    downloadRecord(rec);
  }

  function downloadRecord(rec) {
    var url = URL.createObjectURL(rec.blob);
    var a = document.createElement('a');
    a.href = url; a.download = rec.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
  }

  /* ------------------------------------------------------------------ tools */
  function blobFromCanvas(canvas, type, quality) {
    return new Promise(function (res) { canvas.toBlob(function (b) { res(b); }, type || 'image/jpeg', quality || 0.92); });
  }

  function loadImage(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { res({ img: img, url: url }); };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('تعذر قراءة الصورة: ' + (file.name || ''))); };
      img.src = url;
    });
  }

  function imagesToPdf(files, name) {
    if (!window.PDFLib) { toast('مكتبة PDF غير محمّلة'); return Promise.reject(); }
    var PDFDocument = PDFLib.PDFDocument;
    var A4 = [595.28, 841.89], M = 24;
    return PDFDocument.create().then(function (doc) {
      var chain = Promise.resolve();
      Array.prototype.forEach.call(files, function (f) {
        chain = chain.then(function () {
          return loadImage(f).then(function (o) {
            var canvas = document.createElement('canvas');
            canvas.width = o.img.naturalWidth; canvas.height = o.img.naturalHeight;
            canvas.getContext('2d').drawImage(o.img, 0, 0);
            URL.revokeObjectURL(o.url);
            return blobFromCanvas(canvas, 'image/jpeg', 0.9);
          }).then(function (blob) {
            return blob.arrayBuffer();
          }).then(function (buf) {
            return doc.embedJpg(buf);
          }).then(function (jpg) {
            var pw = A4[0] - M * 2, ph = A4[1] - M * 2;
            var s = Math.min(pw / jpg.width, ph / jpg.height);
            var w = jpg.width * s, h = jpg.height * s;
            var page = doc.addPage([A4[0], A4[1]]);
            page.drawImage(jpg, { x: (A4[0] - w) / 2, y: (A4[1] - h) / 2, width: w, height: h });
          });
        });
      });
      return chain.then(function () { return doc.save(); });
    }).then(function (bytes) {
      return saveBlob(name || ('صور-' + Date.now() + '.pdf'), new Blob([bytes], { type: 'application/pdf' }), 'application/pdf');
    });
  }

  function mergePdfs(files, name) {
    var PDFDocument = PDFLib.PDFDocument;
    return PDFDocument.create().then(function (out) {
      var chain = Promise.resolve();
      Array.prototype.forEach.call(files, function (f) {
        chain = chain.then(function () {
          return f.arrayBuffer().then(function (buf) {
            return PDFDocument.load(buf);
          }).then(function (src) {
            return out.copyPages(src, src.getPageIndices());
          }).then(function (pages) {
            pages.forEach(function (p) { out.addPage(p); });
          });
        });
      });
      return chain.then(function () { return out.save(); });
    }).then(function (bytes) {
      return saveBlob(name || ('مدموج-' + Date.now() + '.pdf'), new Blob([bytes], { type: 'application/pdf' }), 'application/pdf');
    });
  }

  function splitPdf(file, from, to, name) {
    var PDFDocument = PDFLib.PDFDocument;
    return file.arrayBuffer().then(function (buf) {
      return PDFDocument.load(buf);
    }).then(function (src) {
      var total = src.getPageCount();
      var a = Math.max(1, Math.min(from, total)), b = Math.max(a, Math.min(to, total));
      var idx = [];
      for (var i = a - 1; i <= b - 1; i++) idx.push(i);
      return PDFDocument.create().then(function (out) {
        return out.copyPages(src, idx).then(function (pages) {
          pages.forEach(function (p) { out.addPage(p); });
          return out.save();
        });
      });
    }).then(function (bytes) {
      return saveBlob(name || ('مقتطف-' + Date.now() + '.pdf'), new Blob([bytes], { type: 'application/pdf' }), 'application/pdf');
    });
  }

  function pdfToImages(file) {
    if (!window.pdfjsLib || !window.JSZip) { toast('مكتبات المعالجة غير محمّلة'); return Promise.reject(); }
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/vendor/pdf.worker.min.js';
    return file.arrayBuffer().then(function (buf) {
      return pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
    }).then(function (pdf) {
      var zip = new JSZip();
      var chain = Promise.resolve();
      for (var i = 1; i <= pdf.numPages; i++) {
        (function (n) {
          chain = chain.then(function () {
            return pdf.getPage(n).then(function (page) {
              var vp = page.getViewport({ scale: 2 });
              var c = document.createElement('canvas');
              c.width = vp.width; c.height = vp.height;
              return page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () {
                return blobFromCanvas(c, 'image/png');
              }).then(function (blob) {
                zip.file('page-' + ('0' + n).slice(-2) + '.png', blob);
              });
            });
          });
        })(i);
      }
      return chain.then(function () { return zip.generateAsync({ type: 'blob' }); });
    }).then(function (blob) {
      return saveBlob('صور-' + (file.name || 'pdf').replace(/\.pdf$/i, '') + '.zip', blob, 'application/zip');
    });
  }

  function convertImage(file, target) {
    return loadImage(file).then(function (o) {
      var canvas = document.createElement('canvas');
      canvas.width = o.img.naturalWidth; canvas.height = o.img.naturalHeight;
      var ctx = canvas.getContext('2d');
      if (target === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(o.img, 0, 0);
      URL.revokeObjectURL(o.url);
      return blobFromCanvas(canvas, target, 0.92);
    }).then(function (blob) {
      var base = (file.name || 'image').replace(/\.[a-z0-9]+$/i, '');
      var ext = target === 'image/png' ? 'png' : 'jpg';
      return saveBlob(base + '.' + ext, blob, target);
    });
  }

  function printHtml(name, html) {
    var w = window.open('', '_blank');
    if (!w) { toast('المتصفح منع نافذة الطباعة'); return; }
    w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + escapeHtml(name) + '</title>' +
      '<style>@page{size:A4;margin:18mm 16mm}body{font-family:"Noto Naskh Arabic","Times New Roman",serif;font-size:13pt;line-height:1.9;color:#111}' +
      'table{border-collapse:collapse;width:100%}td,th{border:1px solid #bbb;padding:6px}pre{white-space:pre-wrap;font-family:inherit}</style>' +
      '</head><body>' + html + '</body></html>');
    w.document.close(); w.focus();
    setTimeout(function () { w.print(); }, 400);
  }

  /* ------------------------------------------------------------------ sync UI */
  function updateStorage() {
    var el = document.getElementById('storageInfo');
    if (!el) return;
    var total = FILES.reduce(function (a, f) { return a + (f.size || 0); }, 0);
    el.textContent = FILES.length + ' ملف · ' + fmtSize(total) + ' على هذا الجهاز';
  }

  function renderSync() {
    var box = document.getElementById('syncBox');
    if (!box) return;
    var S = window.RiyadaSync;
    if (!S || !S.configured()) {
      box.innerHTML = '<p class="hint">المزامنة بين الأجهزة لم تُفعّل بعد على هذا الإصدار. الملفات محفوظة على هذا الجهاز، ويمكنك تصدير نسخة احتياطية.</p>';
      return;
    }
    if (!S.isOn()) {
      box.innerHTML = '<p>سجّل الدخول بحساب المكتب لتظهر ملفاتك على كل أجهزتك.</p>' +
        '<div class="fields"><div class="field"><label>البريد</label><input id="syEmail" type="email" autocomplete="username"></div>' +
        '<div class="field"><label>كلمة السر</label><input id="syPass" type="password" autocomplete="current-password"></div></div>' +
        '<div class="row"><button class="btn gold" id="syLogin">دخول</button></div><p class="hint" id="syMsg"></p>';
      var b = document.getElementById('syLogin');
      if (b) b.addEventListener('click', function () {
        var e = document.getElementById('syEmail').value.trim();
        var p = document.getElementById('syPass').value;
        var msg = document.getElementById('syMsg');
        msg.textContent = 'جارٍ الدخول…';
        S.signIn(e, p).then(function () {
          renderSync();
          toast('تم الدخول — جارٍ مزامنة الملفات');
          return S.pullAll();
        }).then(function () { return refresh(); }).catch(function (err) {
          msg.textContent = 'تعذر الدخول: ' + (err && err.message || 'تحقق من البيانات');
        });
      });
      return;
    }
    box.innerHTML = '<p>مسجّل الدخول: <b>' + escapeHtml(S.userEmail() || '') + '</b></p>' +
      '<div class="row"><button class="btn gold" id="sySync">مزامنة الآن</button><button class="btn ghost" id="syOut">خروج</button></div>' +
      '<p class="hint" id="syMsg"></p>';
    document.getElementById('sySync').addEventListener('click', function () {
      var msg = document.getElementById('syMsg');
      msg.textContent = 'جارٍ المزامنة…';
      S.pullAll().then(function () { return S.pushAll(FILES); }).then(function () {
        return refresh();
      }).then(function () { msg.textContent = 'تمت المزامنة.'; }).catch(function (e) { msg.textContent = 'فشلت المزامنة: ' + (e && e.message || ''); });
    });
    document.getElementById('syOut').addEventListener('click', function () {
      S.signOut(); renderSync();
    });
  }

  /* ------------------------------------------------------------------ wiring */
  function init() {
    var tabs = document.querySelectorAll('.app-tabs .tab');
    Array.prototype.forEach.call(tabs, function (t) {
      t.addEventListener('click', function () {
        Array.prototype.forEach.call(tabs, function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        ['files', 'tools', 'settings'].forEach(function (name) {
          var p = document.getElementById('tab-' + name);
          if (p) p.hidden = (name !== t.getAttribute('data-tab'));
        });
        if (t.getAttribute('data-tab') === 'settings') renderSync();
      });
    });

    var input = document.getElementById('fileInput');
    var drop = document.getElementById('drop');
    var pick = document.getElementById('btnPick');
    if (pick) pick.addEventListener('click', function () { input.click(); });
    if (input) input.addEventListener('change', function () { addFiles(input.files); input.value = ''; });
    if (drop) {
      ['dragenter', 'dragover'].forEach(function (ev) {
        drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); });
      });
      ['dragleave', 'drop'].forEach(function (ev) {
        drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); });
      });
      drop.addEventListener('drop', function (e) {
        if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
      });
    }

    var libSearch = document.getElementById('libSearch');
    if (libSearch) libSearch.addEventListener('input', function () { searchTerm = libSearch.value.trim(); renderLib(); });
    var btnRefresh = document.getElementById('btnRefresh');
    if (btnRefresh) btnRefresh.addEventListener('click', function () {
      refresh().then(function () { toast('تم التحديث'); });
    });

    var grid = document.getElementById('libGrid');
    if (grid) grid.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-act]');
      if (!btn) return;
      var card = btn.closest('.file-card');
      var id = card && card.getAttribute('data-id');
      if (!id) return;
      var act = btn.getAttribute('data-act');
      idbGet(id).then(function (rec) {
        if (!rec) return;
        if (act === 'open') openViewer(id);
        else if (act === 'print') printRecord(rec);
        else if (act === 'download') downloadRecord(rec);
        else if (act === 'del') {
          if (!confirm('حذف «' + rec.name + '» من المكتبة؟')) return;
          idbDel(id).then(function () { refresh(); toast('تم الحذف'); });
        }
      });
    });

    document.getElementById('vClose').addEventListener('click', closeViewer);
    document.getElementById('vPrint').addEventListener('click', function () {
      if (V.id) idbGet(V.id).then(function (r) { if (r) printRecord(r); });
    });
    document.getElementById('vDownload').addEventListener('click', function () {
      if (V.id) idbGet(V.id).then(function (r) { if (r) downloadRecord(r); });
    });
    document.getElementById('vTools').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-vp]');
      if (!b || !V.pdf) return;
      V.scale = b.getAttribute('data-vp') === '+' ? Math.min(3, V.scale + 0.2) : Math.max(0.6, V.scale - 0.2);
      var z = document.getElementById('vZoom');
      if (z) z.textContent = Math.round(V.scale / 1.2 * 100) + '%';
      renderPdfPages(V.pdf, document.getElementById('vPages'));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && V.open) closeViewer();
    });

    /* tools wiring */
    function toolFiles(inputId) {
      var el = document.getElementById(inputId);
      return el ? el.files : null;
    }

    var t1 = document.getElementById('toolImgPdfGo');
    if (t1) t1.addEventListener('click', function () {
      var files = toolFiles('toolImgPdfFiles');
      if (!files || !files.length) { toast('اختر صورًا أولًا'); return; }
      t1.disabled = true;
      imagesToPdf(files, 'صور-' + Date.now() + '.pdf')
        .then(function () { toast('تم إنشاء PDF وحفظه في المكتبة'); })
        .catch(function (e) { toast('فشل: ' + (e && e.message || '')); })
        .then(function () { t1.disabled = false; });
    });

    var t2 = document.getElementById('toolMergeGo');
    if (t2) t2.addEventListener('click', function () {
      var files = toolFiles('toolMergeFiles');
      if (!files || files.length < 2) { toast('اختر ملفين PDF على الأقل'); return; }
      t2.disabled = true;
      mergePdfs(files, 'مدموج-' + Date.now() + '.pdf')
        .then(function () { toast('تم الدمج وحفظه في المكتبة'); })
        .catch(function (e) { toast('فشل: ' + (e && e.message || '')); })
        .then(function () { t2.disabled = false; });
    });

    var t3 = document.getElementById('toolSplitGo');
    if (t3) t3.addEventListener('click', function () {
      var files = toolFiles('toolSplitFile');
      if (!files || !files.length) { toast('اختر ملف PDF'); return; }
      var from = parseInt(document.getElementById('splitFrom').value || '1', 10);
      var to = parseInt(document.getElementById('splitTo').value || '1', 10);
      t3.disabled = true;
      splitPdf(files[0], from, to, 'مقتطف-' + Date.now() + '.pdf')
        .then(function () { toast('تم استخراج الصفحات في ملف جديد'); })
        .catch(function (e) { toast('فشل: ' + (e && e.message || '')); })
        .then(function () { t3.disabled = false; });
    });

    var t4 = document.getElementById('toolPdfImgGo');
    if (t4) t4.addEventListener('click', function () {
      var files = toolFiles('toolPdfImgFile');
      if (!files || !files.length) { toast('اختر ملف PDF'); return; }
      t4.disabled = true;
      pdfToImages(files[0])
        .then(function () { toast('تم تحويل الصفحات إلى صور (ZIP)'); })
        .catch(function (e) { toast('فشل: ' + (e && e.message || '')); })
        .then(function () { t4.disabled = false; });
    });

    var t5 = document.getElementById('toolDocGo');
    if (t5) t5.addEventListener('click', function () {
      var files = toolFiles('toolDocFile');
      if (!files || !files.length) { toast('اختر ملف Word أو نصًا'); return; }
      var f = files[0];
      if (/\.docx$/i.test(f.name) && window.mammoth) {
        var fr = new FileReader();
        fr.onload = function () {
          mammoth.convertToHtml({ arrayBuffer: fr.result }).then(function (r) { printHtml(f.name, r.value); });
        };
        fr.readAsArrayBuffer(f);
      } else {
        var f2 = new FileReader();
        f2.onload = function () { printHtml(f.name, '<pre>' + escapeHtml(f2.result) + '</pre>'); };
        f2.readAsText(f);
      }
    });

    var t6 = document.getElementById('toolImgConvertGo');
    if (t6) t6.addEventListener('click', function () {
      var files = toolFiles('toolImgConvertFiles');
      var target = document.getElementById('imgTarget').value;
      if (!files || !files.length) { toast('اختر صورًا'); return; }
      var chain = Promise.resolve();
      Array.prototype.forEach.call(files, function (f) {
        chain = chain.then(function () { return convertImage(f, target); });
      });
      t6.disabled = true;
      chain.then(function () { toast('تم تحويل الصور وحفظها في المكتبة'); })
        .catch(function (e) { toast('فشل: ' + (e && e.message || '')); })
        .then(function () { t6.disabled = false; });
    });

    var exp = document.getElementById('btnExportLib');
    if (exp) exp.addEventListener('click', function () {
      if (!FILES.length) { toast('المكتبة فاضية'); return; }
      if (!window.JSZip) { toast('مكتبة ZIP غير محمّلة'); return; }
      var zip = new JSZip();
      var meta = FILES.map(function (f) { return { name: f.name, type: f.type, size: f.size, ts: f.ts }; });
      zip.file('files.json', JSON.stringify(meta, null, 2));
      var chain = Promise.resolve();
      FILES.forEach(function (f, i) {
        chain = chain.then(function () {
          return f.blob.arrayBuffer().then(function (b) { zip.file('files/' + ('000' + i).slice(-3) + '-' + f.name, b); });
        });
      });
      chain.then(function () { return zip.generateAsync({ type: 'blob' }); }).then(function (blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'نسخة-مكتب-ريادة-' + new Date().toISOString().slice(0, 10) + '.zip';
        document.body.appendChild(a); a.click(); a.remove();
        toast('تم تصدير نسخة احتياطية');
      });
    });

    var clr = document.getElementById('btnClearLib');
    if (clr) clr.addEventListener('click', function () {
      if (!confirm('حذف كل الملفات من هذا الجهاز؟ لا يمكن التراجع.')) return;
      var chain = Promise.resolve();
      FILES.forEach(function (f) { chain = chain.then(function () { return idbDel(f.id); }); });
      chain.then(function () { refresh(); toast('تم حذف كل الملفات'); });
    });

    /* install prompt */
    var deferred = null;
    var installBtn = document.getElementById('btnInstall');
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault(); deferred = e;
      if (installBtn) installBtn.hidden = false;
    });
    if (installBtn) installBtn.addEventListener('click', function () {
      if (!deferred) { toast('استخدم قائمة المتصفح: «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»'); return; }
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; installBtn.hidden = true; });
    });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () { });
    }

    refresh().then(function () {
      if (window.RiyadaSync && window.RiyadaSync.isOn && window.RiyadaSync.isOn()) {
        window.RiyadaSync.pullAll().then(function () { refresh(); }).catch(function () { });
      }
    });
    renderSync();
  }

  window.RiyadaStore = {
    all: idbAll,
    put: idbPut,
    get: idbGet,
    del: idbDel,
    markSynced: function (id) {
      return idbGet(id).then(function (r) { if (r) { r.synced = true; return idbPut(r); } });
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
