# -*- coding: utf-8 -*-
"""Shared layout + helpers for the Riyada site build."""
import re, os, io, json

ROOT = os.path.dirname(os.path.abspath(__file__))

NAV = [
    ("index.html", "الرئيسية", "home"),
    ("services.html", "الخدمات", "services"),
    ("templates.html", "النماذج", "templates"),
    ("app.html", "التطبيق", "app"),
    ("clients.html", "العملاء", "clients"),
    ("contact.html", "تواصل", "contact"),
]

HEAD = """<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#0B3D2E">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" href="icons/icon-192.png">
<link rel="stylesheet" href="style.css">
<script src="gate.js"></script>
</head>
<body data-page="{page}">
<header class="topbar">
  <div class="inner">
    <a class="brand" href="index.html"><span class="mark">ر</span><span>مكتب ريادة</span></a>
    <button class="navtoggle" id="navToggle" type="button" aria-label="فتح القائمة" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
    <nav class="mainnav" id="mainnav">
{nav}
    </nav>
  </div>
</header>
"""

FOOT = """<footer class="site-foot">
  <div class="foot-inner">
    <div class="foot-col">
      <p class="foot-brand"><span class="mark">ر</span> مكتب ريادة</p>
      <p class="foot-tag">محاماة واستشارات قانونية — نماذج عقود وعرائض، ومتابعة قضايا.</p>
    </div>
    <div class="foot-col">
      <p class="foot-head">الموقع</p>
      <a href="services.html">الخدمات</a>
      <a href="search.html">بحث</a>
      <a href="about.html">عن المكتب</a>
      <a href="templates.html">النماذج</a>
      <a href="app.html">التطبيق</a>
      <a href="clients.html">العملاء</a>
      <a href="contact.html">تواصل</a>
    </div>
    <div class="foot-col">
      <p class="foot-head">بيانات المكتب</p>
      <p data-office="address" class="office-line"></p>
      <p data-office="hours" class="office-line"></p>
      <p class="office-line"><a data-office="phoneLink" href="contact.html"><span data-office="phone"></span></a></p>
      <p class="office-line"><a data-office="emailLink" href="contact.html"><span data-office="email"></span></a></p>
    </div>
  </div>
  <div class="foot-base">
    <span>© <span id="year">2026</span> مكتب ريادة. كل الحقوق محفوظة.</span>
    <span class="foot-note">النماذج استرشادية تُراجع مع محامٍ قبل الاستخدام.</span>
  </div>
</footer>
<script src="office.js"></script>
<script src="site.js"></script>
</body>
</html>
"""


def nav_html(current):
    out = []
    for href, label, key in NAV:
        cur = ' aria-current="page"' if key == current else ''
        out.append('      <a href="%s"%s>%s</a>' % (href, cur, label))
    return "\n".join(out)


def page(title, desc, page_key, body, extra_scripts=""):
    html = HEAD.format(title=title, desc=desc, page=page_key, nav=nav_html(page_key))
    html += body
    foot = FOOT
    if extra_scripts:
        foot = foot.replace('<script src="office.js"></script>',
                            extra_scripts + '\n<script src="office.js"></script>')
    return html + foot


def read(name):
    with open(os.path.join(ROOT, name), encoding="utf-8") as f:
        return f.read()


def write(name, text):
    path = os.path.join(ROOT, name)
    os.makedirs(os.path.dirname(path), exist_ok=True) if os.path.dirname(path) != ROOT else None
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)
    print("wrote", name, len(text))


CARD_RE = re.compile(
    r'<a class="card" href="(t-[^"]+\.html)" data-card="[^"]*">\s*<h3 class="t">([^<]+)</h3>\s*<p class="d">([^<]+)</p>',
    re.S)


def parse_cards(html):
    cards = {}
    for href, title, desc in CARD_RE.findall(html):
        cards[href] = (title.strip(), desc.strip())
    return cards


def related(cards, hrefs):
    out = []
    for h in hrefs:
        if h in cards:
            t, d = cards[h]
            out.append('<a class="card small" href="%s"><h3 class="t">%s</h3><p class="d">%s</p><span class="go">فتح النموذج ←</span></a>' % (h, t, d))
    return '<div class="grid">%s</div>' % "".join(out)
