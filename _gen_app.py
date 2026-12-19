# -*- coding: utf-8 -*-
"""App page, PWA files, office config."""
from _gen_common import page, write

TOOLS = """
  <section class="app-panel" id="tab-tools" hidden>
    <div class="tools-grid">

      <div class="tool-card">
        <h3>صور ← PDF</h3>
        <p class="hint">اختر صورًا (JPG/PNG) بالترتيب، ويتكوّن ملف PDF بمقاس A4.</p>
        <input type="file" id="toolImgPdfFiles" accept="image/*" multiple>
        <button class="btn gold small" id="toolImgPdfGo" type="button">إنشاء PDF</button>
      </div>

      <div class="tool-card">
        <h3>دمج ملفات PDF</h3>
        <p class="hint">اختر ملفين أو أكثر، ويُدمجون في ملف واحد بالترتيب.</p>
        <input type="file" id="toolMergeFiles" accept="application/pdf" multiple>
        <button class="btn gold small" id="toolMergeGo" type="button">دمج</button>
      </div>

      <div class="tool-card">
        <h3>تقسيم PDF</h3>
        <p class="hint">استخرج نطاق صفحات من ملف PDF في ملف جديد.</p>
        <input type="file" id="toolSplitFile" accept="application/pdf">
        <div class="row tight">
          <label class="mini">من <input type="number" id="splitFrom" min="1" value="1"></label>
          <label class="mini">إلى <input type="number" id="splitTo" min="1" value="1"></label>
        </div>
        <button class="btn gold small" id="toolSplitGo" type="button">استخراج</button>
      </div>

      <div class="tool-card">
        <h3>PDF ← صور</h3>
        <p class="hint">حوّل كل صفحة إلى صورة PNG داخل ملف ZIP.</p>
        <input type="file" id="toolPdfImgFile" accept="application/pdf">
        <button class="btn gold small" id="toolPdfImgGo" type="button">تحويل</button>
      </div>

      <div class="tool-card">
        <h3>Word / نص ← PDF</h3>
        <p class="hint">افتح ملف Word أو نص، ويُجهّز للطباعة أو الحفظ كـ PDF من نافذة الطباعة.</p>
        <input type="file" id="toolDocFile" accept=".docx,.doc,.txt,.md">
        <button class="btn gold small" id="toolDocGo" type="button">تجهيز وطباعة</button>
      </div>

      <div class="tool-card">
        <h3>تحويل صيغة الصور</h3>
        <p class="hint">تحويل بين JPG وPNG (مفيد لصور الموبايل قبل إرسالها).</p>
        <input type="file" id="toolImgConvertFiles" accept="image/*" multiple>
        <select id="imgTarget">
          <option value="image/jpeg">إلى JPG</option>
          <option value="image/png">إلى PNG</option>
        </select>
        <button class="btn gold small" id="toolImgConvertGo" type="button">تحويل</button>
      </div>

    </div>
  </section>
"""

APP_BODY = """<section class="hero hero-sm app-hero"><div class="inner">
  <h1>تطبيق مكتب ريادة</h1>
  <p class="tag">مكتبة ملفات واحدة على الكمبيوتر والموبايل: ارفع من الموبايل، افتح واطبع من الكمبيوتر.</p>
  <div class="rule"></div>
  <div class="row hero-actions">
    <button class="btn gold" id="btnInstall" type="button" hidden>ثبّت التطبيق على الجهاز</button>
    <a class="btn light" href="#install">طريقة التركيب</a>
  </div>
</div></section>
<main class="page app-main">
  <div class="app-tabs">
    <button class="tab active" type="button" data-tab="files">الملفات</button>
    <button class="tab" type="button" data-tab="tools">أدوات الملفات</button>
    <button class="tab" type="button" data-tab="settings">الإعدادات</button>
  </div>

  <section class="app-panel" id="tab-files">
    <div class="drop" id="drop">
      <input type="file" id="fileInput" multiple hidden>
      <p class="drop-title">اسحب الملفات هنا</p>
      <p class="hint">أو</p>
      <button class="btn gold" id="btnPick" type="button">اختر ملفات من الجهاز</button>
      <p class="hint">PDF · صور · Word · Excel · نصوص</p>
    </div>
    <div class="lib-bar">
      <input type="search" id="libSearch" placeholder="ابحث في الملفات…" aria-label="بحث في الملفات">
      <button class="btn ghost small" id="btnRefresh" type="button">تحديث</button>
      <span class="lib-count" id="storageInfo"></span>
    </div>
    <div class="lib-grid" id="libGrid"></div>
    <div class="empty-state" id="libEmpty">مكتبة الملفات فاضية. ارفع أول ملف.</div>
  </section>
__TOOLS__
  <section class="app-panel" id="tab-settings" hidden>
    <div class="settings-grid">
      <div class="tool-card">
        <h3>المزامنة بين الأجهزة</h3>
        <div id="syncBox"></div>
      </div>
      <div class="tool-card">
        <h3>نسخة احتياطية</h3>
        <p class="hint">صدّر كل الملفات في ملف ZIP واحد، أو احذف نسخة هذا الجهاز.</p>
        <div class="row"><button class="btn ghost small" id="btnExportLib" type="button">تصدير ZIP</button>
        <button class="btn ghost small danger" id="btnClearLib" type="button">حذف ملفات الجهاز</button></div>
      </div>
    </div>
  </section>

  <section class="section" id="install">
    <div class="section-head"><h2>تركيب التطبيق على الكمبيوتر والموبايل</h2></div>
    <div class="grid three">
      <div class="why-card"><h3>على الأندرويد</h3><p>افتح الرابط في Chrome، ثم من القائمة ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». يظهر كأيقونة مستقلة.</p></div>
      <div class="why-card"><h3>على الكمبيوتر</h3><p>افتح الرابط في Chrome أو Edge، ومن أيقونة التثبيت في شريط العنوان اختر «تثبيت». يفتح في نافذة مستقلة.</p></div>
      <div class="why-card"><h3>على الآيفون</h3><p>افتح الرابط في Safari، اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».</p></div>
    </div>
    <p class="hint">التطبيق يعمل بنفس الرابط على كل الأجهزة، ولا يحتاج متجرًا ولا اشتراكًا.</p>
  </section>
</main>

<div class="viewer" id="viewer" hidden>
  <div class="v-bar">
    <span class="v-title" id="vTitle">ملف</span>
    <div class="v-tools" id="vTools"></div>
    <div class="v-actions">
      <button class="btn small ghost" id="vPrint" type="button">طباعة</button>
      <button class="btn small ghost" id="vDownload" type="button">تحميل</button>
      <button class="btn small gold" id="vClose" type="button">إغلاق</button>
    </div>
  </div>
  <div class="v-stage" id="vStage"></div>
</div>
"""

APP_BODY = APP_BODY.replace("__TOOLS__", TOOLS)

VENDOR = """<script src="assets/vendor/pdf.min.js"></script>
<script src="assets/vendor/pdf-lib.min.js"></script>
<script src="assets/vendor/mammoth.browser.min.js"></script>
<script src="assets/vendor/jszip.min.js"></script>
<script src="sync.js"></script>
<script src="app.js"></script>"""

write("app.html", page("التطبيق — مكتب ريادة", "تطبيق مكتب ريادة: مكتبة ملفات مشتركة بين الكمبيوتر والموبايل، فتح وطباعة وتحويل الملفات.", "app", APP_BODY, extra_scripts=VENDOR))

MANIFEST = """{
  "name": "مكتب ريادة",
  "short_name": "ريادة",
  "description": "مكتب ريادة — نماذج وملفات المكتب على الكمبيوتر والموبايل.",
  "lang": "ar",
  "dir": "rtl",
  "start_url": "./app.html",
  "scope": "./",
  "display": "standalone",
  "orientation": "any",
  "background_color": "#FAF8F2",
  "theme_color": "#0B3D2E",
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "icons/icon-512-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "shortcuts": [
    { "name": "النماذج", "url": "./templates.html" },
    { "name": "الملفات", "url": "./app.html" },
    { "name": "العملاء", "url": "./clients.html" }
  ]
}
"""
write("manifest.webmanifest", MANIFEST)

SW = """/* مكتب ريادة — service worker (شبكة أولًا، وكاش للعمل بدون إنترنت) */
const CACHE = 'riyada-v4';
const SHELL = [
  './', './index.html', './app.html', './templates.html', './services.html', './contact.html',
  './about.html', './clients.html', './search.html', './search-index.json',
  './style.css', './site.js', './app.js', './sync.js',
  './office.js', './gate.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.includes('/storage/v1/') || url.pathname.includes('/rest/v1/') || url.pathname.includes('/auth/v1/')) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
"""
write("sw.js", SW)

OFFICE = """/* إعدادات المكتب — عدّل القيم هنا مرة واحدة وتظهر في الموقع كله */
window.OFFICE = {
  name: 'مكتب ريادة',
  phone: '',        /* مثال: '01000000000' */
  whatsapp: '',     /* رقم واتساب بصيغة دولية بدون + مثال: '201000000000' */
  email: '',        /* مثال: 'office@example.com' */
  address: '',      /* مثال: 'شارع الجمهورية، أسيوط' */
  hours: ''         /* مثال: 'السبت – الخميس، ١٠ ص – ٥ م' */
};

/* إعدادات المزامنة بين الأجهزة (تُملأ عند التفعيل) */
window.SUPABASE = {
  url: 'https://wnmhuoxvzdnnksuuxejy.supabase.co',
  anonKey: 'sb_publishable_gt1wb3qy42llqcWqtOzTFQ_XjxZrHpd',
  bucket: 'riyada'
};

(function () {
  var O = window.OFFICE || {};
  function setAll(sel, value, hideEmpty) {
    document.querySelectorAll('[data-office="' + sel + '"]').forEach(function (el) {
      if (value) {
        el.textContent = value;
        if (el.tagName === 'A') el.setAttribute('href', sel.indexOf('Link') !== -1 ? el.getAttribute('href') : el.getAttribute('href'));
      } else if (hideEmpty) {
        var host = el.closest('p, dd, .office-line') || el;
        host.hidden = true;
      }
    });
  }
  setAll('phone', O.phone, true);
  setAll('wa', O.whatsapp ? 'واتساب' : '', true);
  setAll('email', O.email, true);
  setAll('address', O.address, true);
  setAll('hours', O.hours, true);

  document.querySelectorAll('[data-office="phoneLink"]').forEach(function (a) {
    if (O.phone) a.setAttribute('href', 'tel:' + O.phone.replace(/\\s+/g, '')); else a.closest('p, dd').hidden = true;
  });
  document.querySelectorAll('[data-office="waLink"]').forEach(function (a) {
    if (O.whatsapp) a.setAttribute('href', 'https://wa.me/' + O.whatsapp.replace(/\\D/g, '')); else a.closest('p, dd').hidden = true;
  });
  document.querySelectorAll('[data-office="emailLink"]').forEach(function (a) {
    if (O.email) a.setAttribute('href', 'mailto:' + O.email); else a.closest('p, dd').hidden = true;
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* نموذج التواصل */
  var form = document.getElementById('contactForm');
  if (form) {
    var build = function () {
      var name = (document.getElementById('c_name') || {}).value || '';
      var phone = (document.getElementById('c_phone') || {}).value || '';
      var topic = (document.getElementById('c_topic') || {}).value || '';
      var msg = (document.getElementById('c_msg') || {}).value || '';
      return 'طلب تواصل مع مكتب ريادة\\n' +
        'الاسم: ' + name + '\\n' +
        'التليفون: ' + phone + '\\n' +
        'الموضوع: ' + topic + '\\n' +
        'التفاصيل: ' + msg;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = build();
      var hint = document.getElementById('contactHint');
      if (O.whatsapp) {
        var url = 'https://wa.me/' + O.whatsapp.replace(/\\D/g, '') + '?text=' + encodeURIComponent(text);
        window.open(url, '_blank');
        if (hint) hint.textContent = 'فُتح واتساب المكتب بالرسالة جاهزة — اضغط إرسال.';
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(function () {
          if (hint) hint.textContent = 'تم نسخ الرسالة. الصقها في واتساب أو إيميل المكتب.';
        });
      } else if (hint) {
        hint.textContent = 'انسخ نص الرسالة يدويًا وأرسله للمكتب.';
      }
    });
    var copyBtn = document.getElementById('copyMsg');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var text = build();
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () {
        var hint = document.getElementById('contactHint');
        if (hint) hint.textContent = 'تم نسخ الرسالة.';
      });
    });
  }
})();
"""
write("office.js", OFFICE)
