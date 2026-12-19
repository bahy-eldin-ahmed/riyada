# -*- coding: utf-8 -*-
"""Unified search page + index (templates + services)."""
import json
from _gen_common import page, write, read, parse_cards
from _gen_services import SERVICES

main_tpl = read("_build/tpl_sections.html")
cards = parse_cards(main_tpl)

idx = []
for href, (t, d) in cards.items():
    idx.append({"k": "نموذج", "title": t, "desc": d, "url": href})
for s in SERVICES:
    idx.append({"k": "خدمة", "title": s["title"], "desc": s["short"], "url": "s-%s.html" % s["id"]})
write("search-index.json", json.dumps(idx, ensure_ascii=False))

BODY = """<section class="hero hero-sm"><div class="inner">
  <h1>ابحث في الموقع</h1>
  <p class="tag">ابحث في النماذج والخدمات معًا: بيع، إيجار، نفقة، نقض، ترخيص، مجلس الدولة…</p>
  <div class="rule"></div>
  <div class="searchbox">
    <span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg></span>
    <input id="q" type="search" placeholder="اكتب كلمة: بيع، إيجار، نفقة…" aria-label="بحث" autocomplete="off">
  </div>
  <p class="searchhint" id="hint"></p>
</div></section>
<main class="page">
  <div id="results"></div>
</main>
<script>
(function () {
  var input = document.getElementById('q');
  var box = document.getElementById('results');
  var hint = document.getElementById('hint');
  var DATA = null;
  function norm(s) {
    return String(s || '').replace(/[\\u064B-\\u0652\\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\\s+/g, ' ').trim().toLowerCase();
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function render(q) {
    if (!DATA) return;
    var nq = norm(q);
    var rows = DATA.filter(function (it) {
      if (!nq) return it.k === 'خدمة';
      return norm(it.title + ' ' + it.desc).indexOf(nq) !== -1;
    });
    if (!nq) hint.textContent = 'أقسام الخدمات — أو اكتب كلمة للبحث في النماذج والخدمات';
    else hint.textContent = rows.length ? (rows.length + ' نتيجة') : 'لا نتائج';
    if (!rows.length) {
      box.innerHTML = '<div class="empty-state">لا يوجد نتائج مطابقة. جرّب كلمة أقصر، أو <a href="templates.html">تصفح كل النماذج</a>.</div>';
      return;
    }
    var groups = {};
    rows.forEach(function (r) { (groups[r.k] = groups[r.k] || []).push(r); });
    var html = '';
    ['خدمة', 'نموذج'].forEach(function (k) {
      if (!groups[k]) return;
      html += '<section class="section"><div class="section-head"><h2>' + k + '</h2><span class="count">' +
        groups[k].length + '</span></div><div class="grid">';
      groups[k].forEach(function (r) {
        html += '<a class="card" href="' + esc(r.url) + '"><h3 class="t">' + esc(r.title) +
          '</h3><p class="d">' + esc(r.desc) + '</p><span class="go">فتح ←</span></a>';
      });
      html += '</div></section>';
    });
    box.innerHTML = html;
  }
  fetch('search-index.json').then(function (r) { return r.json(); }).then(function (d) {
    DATA = d;
    var q = '';
    try { q = new URLSearchParams(location.search).get('q') || ''; } catch (e) { }
    input.value = q;
    render(q);
  }).catch(function () {
    box.innerHTML = '<div class="empty-state">تعذر تحميل فهرس البحث.</div>';
  });
  input.addEventListener('input', function () { render(input.value); });
})();
</script>"""

write("search.html", page("بحث — مكتب ريادة", "ابحث في نماذج العقود وخدمات مكتب ريادة.", "search", BODY))
print("search index entries:", len(idx))
