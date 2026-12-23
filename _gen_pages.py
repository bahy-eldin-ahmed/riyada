# -*- coding: utf-8 -*-
"""Builds home, templates, contact, about, app pages, PWA files, and rewrites nav."""
import re, os, json, subprocess
from _gen_common import page, write, read, parse_cards, related, ROOT
from _gen_services import SERVICES, build_services

main_tpl = read("_build/tpl_sections.html")
cards = parse_cards(main_tpl)

# ---------------------------------------------------------------- templates
N_CARDS = len(cards)
N_SECTIONS = len(set(re.findall(r'<h2>([^<]+)</h2>', main_tpl)))
tpl_body = """<section class="hero hero-sm"><div class="inner">
  <h1>نماذج العقود والعرائض</h1>
  <p class="tag">__NC__ نموذجًا في __NS__ أقسام. اكتب بياناتك في الخانات، والنص يتكوّن جاهزًا للطباعة على A4.</p>
  <div class="rule"></div>
  <div class="searchbox">
    <span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg></span>
    <input id="search" type="search" placeholder="ابحث باسم النموذج: بيع، إيجار، نفقة، نقض…" aria-label="بحث في النماذج" autocomplete="off">
  </div>
  <p class="searchhint" id="searchhint"></p>
</div></section>
<main class="page">__MAIN__</main>"""
tpl_body = tpl_body.replace("__NC__", str(N_CARDS)).replace("__NS__", str(N_SECTIONS)).replace("__MAIN__", main_tpl)
write("templates.html", page("النماذج — مكتب ريادة", "نماذج عقود وعرائض قانونية مصرية جاهزة للطباعة، تُملأ في دقائق.", "templates", tpl_body))

# ---------------------------------------------------------------- home
svc_cards = "".join(
    '<a class="card svc" href="s-%s.html"><span class="ico">%s</span><h3 class="t">%s</h3><p class="d">%s</p><span class="go">تفاصيل الخدمة ←</span></a>'
    % (s["id"], s["icon"], s["title"], s["short"]) for s in SERVICES)

featured = ["t-sale-property.html", "t-lease-residential.html", "t-employment.html",
            "t-family-divorce.html", "t-loan.html", "t-crim-defense-memo.html"]
feat_cards = related(cards, featured)

home = """<section class="hero hero-home">
  <div class="inner">
    <div class="hero-grid">
      <div>
        <p class="kicker">محاماة واستشارات قانونية</p>
        <h1>مكتب ريادة</h1>
        <p class="tag">متابعة قضايا، صياغة عقود، و__N__ نموذجًا قانونيًا جاهزًا للطباعة — على الكمبيوتر والموبايل.</p>
        <div class="hero-actions">
          <a class="btn gold" href="contact.html">احجز استشارة</a>
          <a class="btn light" href="templates.html">تصفح النماذج</a>
          <a class="btn outline" href="app.html">افتح التطبيق</a>
        </div>
        <div class="hero-stats">
          <div><b>__N__</b><span>نموذج قانوني</span></div>
          <div><b>__N__</b><span>قسم خدمات</span></div>
          <div><b>A4</b><span>جاهز للطباعة</span></div>
        </div>
      </div>
      <div class="hero-card">
        <h3>ابحث عن نموذجك</h3>
        <form action="search.html" method="get" class="searchbox home-search">
          <span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg></span>
          <input type="search" name="q" placeholder="بيع، إيجار، نفقة، نقض، ترخيص…" aria-label="بحث في النماذج">
        </form>
        <ul class="quick-links">
          <li><a href="templates.html">عقود مدنية</a></li>
          <li><a href="templates.html">عقود تجارية</a></li>
          <li><a href="templates.html">إيجارات</a></li>
          <li><a href="templates.html">أحوال شخصية</a></li>
          <li><a href="templates.html">جنح وعرائض</a></li>
          <li><a href="templates.html">مجلس الدولة</a></li>
        </ul>
        <p class="hero-card-note">كل نموذج صفحة واحدة قابلة للطباعة، تُملأ من الخانات مباشرة.</p>
      </div>
    </div>
  </div>
</section>
<main class="page">
  <section class="section">
    <div class="section-head"><h2>خدمات المكتب</h2><span class="count">__N__ أقسام</span></div>
    <div class="grid">__N__</div>
  </section>

  <section class="section">
    <div class="section-head"><h2>نماذج يكثر طلبها</h2><span class="count"><a href="templates.html">كل النماذج ←</a></span></div>
    __N__
  </section>

  <section class="section">
    <div class="app-promo">
      <div class="app-promo-text">
        <h2>التطبيق — ملفات المكتب على الكمبيوتر والموبايل</h2>
        <p>تطبيق واحد يتركّب على الكمبيوتر وعلى الموبايل: مكتبة ملفات واحدة، تفتح PDF والصور وملفات Word، تحوّل ودمج وتقسم وتطبع — من غير اشتراكات.</p>
        <ul class="ticks">
          <li>ملف تبعته من الموبايل يظهر على الكمبيوتر والعكس.</li>
          <li>فتح وطباعة الملفات داخل التطبيق مباشرة.</li>
          <li>تحويل الصور إلى PDF، دمج وتقسيم الملفات، Word إلى PDF.</li>
        </ul>
        <div class="row"><a class="btn gold" href="app.html">افتح التطبيق</a><a class="btn ghost" href="app.html#install">طريقة التركيب</a></div>
      </div>
      <div class="app-promo-art" aria-hidden="true">
        <div class="phone"><div class="phone-bar"></div><div class="phone-body">
          <div class="ph-row"></div><div class="ph-row"></div><div class="ph-row short"></div><div class="ph-row"></div>
        </div></div>
        <div class="laptop"><div class="lap-screen"><div class="ph-row"></div><div class="ph-row short"></div><div class="ph-row"></div></div><div class="lap-base"></div></div>
      </div>
    </div>
  </section>

  <section class="section why">
    <div class="section-head"><h2>لماذا ريادة</h2></div>
    <div class="grid three">
      <div class="why-card"><h3>خطة واضحة قبل أي خطوة</h3><p>تقييم أولي للموقف والمستندات، وتقدير واقعي للوقت والتكلفة قبل رفع الدعوى.</p></div>
      <div class="why-card"><h3>أوراق مكتوبة بدقة</h3><p>عقود ومذكرات مصاغة على نصوص القانون المصري، ومراجعة كل مستند قبل التوقيع.</p></div>
      <div class="why-card"><h3>متابعة حتى التنفيذ</h3><p>لا ينتهي العمل بصدور الحكم: نتابع إجراءات التنفيذ واستلام الحقوق.</p></div>
    </div>
  </section>

  <section class="section">
    <div class="cta-box">
      <div><h2>عندك موعد أو ورقة محتاجة رأي؟</h2><p>ابعت ملخص حالتك، وهنرد عليك بخطوة أولى واضحة.</p></div>
      <a class="btn gold" href="contact.html">تواصل مع المكتب</a>
    </div>
  </section>
</main>"""
_home_args = [str(N_CARDS), str(N_CARDS), str(len(SERVICES)), str(len(SERVICES)), svc_cards, feat_cards]
for _a in _home_args:
    home = home.replace("__N__", _a, 1)
write("index.html", page("مكتب ريادة — محاماة واستشارات قانونية", "مكتب ريادة: متابعة قضايا، استشارات قانونية، ونماذج عقود وعرائض جاهزة للطباعة على الكمبيوتر والموبايل.", "home", home))

# ---------------------------------------------------------------- contact
contact = """<section class="hero hero-sm"><div class="inner">
  <h1>تواصل مع المكتب</h1>
  <p class="tag">ابعت ملخص حالتك والمستندات المتاحة، وهنرد عليك بخطوة أولى واضحة.</p>
  <div class="rule"></div>
</div></section>
<main class="page">
  <div class="contact-wrap">
    <section class="form-panel">
      <h2>نموذج التواصل</h2>
      <p class="panel-sub">اكتب البيانات، واضغط الزر — الرسالة تتجهز جاهزة للإرسال على واتساب المكتب.</p>
      <form id="contactForm">
        <div class="fields">
          <div class="field"><label for="c_name">الاسم</label><input id="c_name" name="name" type="text" placeholder="اسمك بالكامل" required></div>
          <div class="field"><label for="c_phone">التليفون</label><input id="c_phone" name="phone" type="tel" placeholder="01xxxxxxxxx" required></div>
          <div class="field wide"><label for="c_topic">نوع الموضوع</label>
            <select id="c_topic" name="topic">
              <option>استشارة قانونية</option>
              <option>قضية مدنية</option>
              <option>قضية جنائية</option>
              <option>أحوال شخصية</option>
              <option>قضية عمالية</option>
              <option>عقارات وشهر عقاري</option>
              <option>شركات وتجاري</option>
              <option>مجلس الدولة</option>
              <option>تراخيص</option>
              <option>صياغة عقد</option>
            </select>
          </div>
          <div class="field wide"><label for="c_msg">تفاصيل الحالة</label><textarea id="c_msg" name="msg" rows="5" placeholder="اكتب في سطرين: الموضوع، التاريخ، والورق الموجود معاك." required></textarea></div>
        </div>
        <div class="row">
          <button class="btn gold" type="submit">تجهيز الرسالة</button>
          <button class="btn ghost" type="button" id="copyMsg">نسخ النص</button>
        </div>
        <p class="hint" id="contactHint">لا تُرسل بيانات حساسة قبل التحدث مع المكتب.</p>
      </form>
    </section>
    <aside class="office-panel">
      <h2>بيانات المكتب</h2>
      <dl class="office-dl">
        <dt>العنوان</dt><dd data-office="address"></dd>
        <dt>مواعيد العمل</dt><dd data-office="hours"></dd>
        <dt>التليفون</dt><dd><a data-office="phoneLink" href="#"><span data-office="phone"></span></a></dd>
        <dt>واتساب</dt><dd><a data-office="waLink" href="#"><span data-office="wa"></span></a></dd>
        <dt>الإيميل</dt><dd><a data-office="emailLink" href="#"><span data-office="email"></span></a></dd>
      </dl>
      <p class="hint" id="officeFallback">للاستفسار السريع، اكتب بياناتك في النموذج المجاور وهنرد عليك في أقرب وقت.</p>
    </aside>
  </div>
</main>"""
write("contact.html", page("تواصل — مكتب ريادة", "بيانات التواصل مع مكتب ريادة ونموذج لإرسال ملخص الحالة.", "contact", contact))

# ---------------------------------------------------------------- about
about = """<section class="hero hero-sm"><div class="inner">
  <h1>عن المكتب</h1>
  <p class="tag">مكتب ريادة — محاماة واستشارات قانونية، وعمل منظم على الأوراق من أول لحظة.</p>
  <div class="rule"></div>
</div></section>
<main class="page">
  <section class="section prose">
    <h2>طريقة عملنا</h2>
    <p>نبدأ دائمًا بقراءة الأوراق. الملف الذي يُبنى على مستندات مفحوصة يوفر على صاحبه جلسات ووقتًا ومصاريف، والملف الذي يُبنى على الافتراض ينتهي غالبًا إلى إعادة العمل من البداية. لذلك الجلسة الأولى عندنا ليست مجاملة: نقرأ، نسأل، ثم نقول رأيًا صريحًا في مركزك القانوني.</p>
    <h2>ما نلتزم به</h2>
    <ul class="ticks">
      <li>سرية كاملة لبيانات العملاء وملفاتهم.</li>
      <li>تقدير واقعي للمدة والتكلفة قبل بدء العمل، لا وعود غير قابلة للتحقق.</li>
      <li>شرح كل خطوة بلغة مفهومة، وإرسال نسخة من كل ورقة تخصك.</li>
      <li>مراجعة أي مستند قبل توقيعه، وتوضيح آثاره القانونية.</li>
    </ul>
    <h2>الأدوات</h2>
    <p>الموقع فيه مكتبة نماذج عقود وعرائض جاهزة للطباعة، وتطبيق لمكتبة ملفات المكتب يعمل على الكمبيوتر والموبايل، وقسم لبيانات العملاء يساعد في تعبئة النماذج تلقائيًا. البيانات الشخصية في قسم العملاء تُحفظ على جهازك فقط.</p>
    <div class="row"><a class="btn gold" href="contact.html">تواصل مع المكتب</a><a class="btn ghost" href="services.html">الخدمات</a></div>
  </section>
</main>"""
write("about.html", page("عن المكتب — مكتب ريادة", "عن مكتب ريادة وطريقة العمل والالتزامات تجاه العميل.", "about", about))

# ---------------------------------------------------------------- nav rewrite in template pages + clients
NAVMAP = {
    '<a href="index.html">النماذج</a>': '<a href="index.html">الرئيسية</a>\n      <a href="services.html">الخدمات</a>\n      <a href="templates.html">النماذج</a>\n      <a href="app.html">التطبيق</a>',
    '<a href="index.html" aria-current="page">النماذج</a>': '<a href="index.html">الرئيسية</a>\n      <a href="services.html">الخدمات</a>\n      <a href="templates.html" aria-current="page">النماذج</a>\n      <a href="app.html">التطبيق</a>',
    '<a href="clients.html" aria-current="page">العملاء</a>': '<a href="clients.html" aria-current="page">العملاء</a>\n      <a href="contact.html">تواصل</a>',
    '<a href="clients.html">العملاء</a>': '<a href="clients.html">العملاء</a>\n      <a href="contact.html">تواصل</a>',
}
for fn in sorted(os.listdir(ROOT)):
    if not fn.endswith(".html") or fn.startswith("_") or fn in ("index.html", "templates.html", "services.html", "contact.html", "about.html"):
        continue
    if not (fn.startswith("t-") or fn == "clients.html"):
        continue
    html = read(fn)
    for k, v in NAVMAP.items():
        html = html.replace(k, v)
    # remove duplicate print toolbar
    html = re.sub(r'\s*<div class="doc-actions no-print"[^>]*>.*?</div>', '', html, flags=re.S)
    # add manifest + icons in head
    if 'rel="manifest"' not in html:
        html = html.replace('<link rel="stylesheet" href="style.css">',
                            '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icons/icon-180.png">\n<link rel="stylesheet" href="style.css">')
    write(fn, html)

build_services(cards)
print("templates count", len(cards))
