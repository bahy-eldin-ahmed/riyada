# -*- coding: utf-8 -*-
"""Appends the v2 stylesheet block to style.css (idempotent)."""
import os
from _gen_common import ROOT

MARK = "/* ==== riyada v2 ==== */"

CSS = r"""
/* ==== riyada v2 ==== */
/* ---------- nav toggle ---------- */
.navtoggle{display:none;width:40px;height:36px;border:1px solid rgba(200,162,74,.5);border-radius:9px;background:transparent;padding:7px 9px;flex-direction:column;justify-content:space-between;cursor:pointer}
.navtoggle span{display:block;height:2px;background:#E9E3D3;border-radius:2px}
@media (max-width:880px){
  .navtoggle{display:flex}
  .mainnav{display:none;position:absolute;top:100%;right:0;left:0;background:var(--green);flex-direction:column;padding:8px 12px 14px;border-bottom:2px solid var(--gold);box-shadow:0 12px 24px rgba(0,0,0,.18)}
  .mainnav.open{display:flex}
  .mainnav a{padding:11px 10px;border-radius:8px}
  .topbar .inner{position:relative}
}

/* ---------- buttons ---------- */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:11px 18px;border-radius:11px;border:1px solid transparent;background:var(--green);color:#fff;font-family:inherit;font-size:15px;font-weight:600;cursor:pointer;transition:transform .12s ease,background .15s ease}
.btn:hover{transform:translateY(-1px)}
.btn.gold{background:var(--gold);color:#20180a;border-color:#b3903f}
.btn.gold:hover{background:#d4b05c}
.btn.ghost{background:transparent;color:var(--green);border-color:var(--line)}
.btn.ghost:hover{background:#f1ece0}
.btn.light{background:rgba(255,255,255,.14);color:#fff;border-color:rgba(255,255,255,.35)}
.btn.outline{background:transparent;color:#fff;border-color:var(--gold)}
.btn.small{padding:7px 12px;font-size:13.5px;border-radius:9px}
.btn.danger{color:#8d2c2c;border-color:#e3c4c4}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.row.tight{gap:8px}
.hint{color:var(--muted);font-size:13.5px;margin:8px 0 0}

/* ---------- hero ---------- */
.hero-sm .inner{padding:30px 18px 26px}
.hero-sm h1{font-size:29px}
.hero-home .inner{padding:36px 18px 34px}
.hero-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:30px;align-items:start}
.kicker{margin:0 0 6px;color:var(--gold);font-size:14px;letter-spacing:.4px}
.hero-actions{display:flex;gap:10px;flex-wrap:wrap;margin:20px 0 0}
.hero-stats{display:flex;gap:26px;margin-top:26px;flex-wrap:wrap}
.hero-stats div{display:flex;flex-direction:column}
.hero-stats b{font-family:'Noto Naskh Arabic','Times New Roman',serif;font-size:24px;color:var(--gold)}
.hero-stats span{font-size:13px;color:#C9C2AF}
.hero-card{background:rgba(255,255,255,.97);border:1px solid rgba(200,162,74,.5);border-radius:var(--radius);padding:18px;color:var(--ink);box-shadow:0 18px 40px rgba(0,0,0,.18)}
.hero-card h3{font-family:'Noto Naskh Arabic','Times New Roman',serif;color:var(--green);font-size:18px;margin:0 0 10px}
.home-search{margin:0 0 12px}
.home-search input{border:1px solid var(--line);background:#fff}
.home-search .ico{left:14px;color:var(--muted)}
.quick-links{list-style:none;display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0}
.quick-links a{display:inline-block;padding:6px 11px;border:1px solid var(--line);border-radius:20px;font-size:13.5px;background:#fbf9f3}
.quick-links a:hover{border-color:var(--gold)}
.hero-card-note{font-size:13px;color:var(--muted);margin:12px 0 0}
@media (max-width:880px){.hero-grid{grid-template-columns:1fr}}

/* ---------- cards ---------- */
.card.svc .ico{font-size:24px;line-height:1}
.card.small{padding:14px}
.grid.three{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.why-card{background:var(--white);border:1px solid var(--line);border-radius:var(--radius);padding:18px;box-shadow:var(--shadow)}
.why-card h3{font-family:'Noto Naskh Arabic','Times New Roman',serif;color:var(--green);font-size:18px;margin:0 0 6px}
.why-card p{margin:0;color:var(--muted);font-size:14.5px}

/* ---------- service page ---------- */
.svc-hero{display:flex;gap:20px;align-items:flex-start;background:var(--white);border:1px solid var(--line);border-radius:var(--radius);padding:22px;margin-top:6px;box-shadow:var(--shadow)}
.svc-hero .ico.big{font-size:34px;line-height:1;background:#f6f1e3;border:1px solid var(--line);border-radius:14px;padding:12px}
.svc-hero h1{font-family:'Noto Naskh Arabic','Times New Roman',serif;color:var(--green);font-size:26px;margin:0 0 8px}
.svc-hero .lead{margin:0 0 14px;color:#3d4a44;font-size:15.5px;max-width:75ch}
@media (max-width:700px){.svc-hero{flex-direction:column}}
.prose-two{display:grid;grid-template-columns:1fr 1fr;gap:26px}
@media (max-width:800px){.prose-two{grid-template-columns:1fr}}
.prose-two h2,.prose h2,.section h2{font-family:'Noto Naskh Arabic','Times New Roman',serif;color:var(--green);font-size:21px;margin:0 0 10px}
.prose{max-width:80ch}
.prose p{color:#3d4a44}
ul.ticks{list-style:none;padding:0;margin:0}
ul.ticks li{position:relative;padding-inline-start:26px;margin-bottom:9px;color:#3d4a44;font-size:15px}
ul.ticks li:before{content:"✓";position:absolute;inset-inline-start:0;top:0;color:var(--gold);font-weight:700}
ol.steps{list-style:none;counter-reset:s;padding:0;margin:0;display:grid;gap:12px}
ol.steps li{counter-increment:s;position:relative;padding-inline-start:46px;background:var(--white);border:1px solid var(--line);border-radius:12px;padding:14px 14px 14px 46px;box-shadow:var(--shadow)}
ol.steps li:before{content:counter(s);position:absolute;inset-inline-start:14px;top:12px;width:26px;height:26px;border-radius:50%;background:var(--green);color:var(--gold);display:grid;place-items:center;font-size:13px;font-weight:700}
details.faq{background:var(--white);border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin-bottom:10px}
details.faq summary{cursor:pointer;font-weight:600;color:var(--green)}
details.faq p{margin:10px 0 0;color:#3d4a44;font-size:15px}
.cta-box{display:flex;align-items:center;justify-content:space-between;gap:18px;background:linear-gradient(135deg,var(--green),var(--green-2));border-radius:var(--radius);padding:24px;color:#fff;flex-wrap:wrap;border:1px solid var(--green-2)}
.cta-box h2{font-family:'Noto Naskh Arabic','Times New Roman',serif;color:#fff;font-size:21px;margin:0 0 6px}
.cta-box p{margin:0;color:#D8D2C0;font-size:15px}

/* ---------- app promo ---------- */
.app-promo{display:grid;grid-template-columns:1.1fr .9fr;gap:26px;align-items:center;background:var(--white);border:1px solid var(--line);border-radius:var(--radius);padding:24px;box-shadow:var(--shadow)}
.app-promo h2{font-family:'Noto Naskh Arabic','Times New Roman',serif;color:var(--green);font-size:22px;margin:0 0 8px}
.app-promo p{color:#3d4a44;margin:0 0 12px}
.app-promo-art{display:flex;align-items:flex-end;justify-content:center;gap:14px}
.phone{width:86px;height:170px;border:2px solid var(--green);border-radius:16px;background:#fff;padding:6px;display:flex;flex-direction:column;gap:4px}
.phone-bar{height:6px;background:var(--gold-soft);border-radius:4px}
.phone-body{flex:1;display:flex;flex-direction:column;gap:5px;padding-top:4px}
.ph-row{height:9px;background:#eee6d2;border-radius:3px}
.ph-row.short{width:60%}
.laptop{width:180px}
.lap-screen{border:2px solid var(--green);border-radius:8px 8px 0 0;background:#fff;padding:10px;display:flex;flex-direction:column;gap:6px;height:110px}
.lap-base{height:8px;background:var(--green);border-radius:0 0 8px 8px}
@media (max-width:800px){.app-promo{grid-template-columns:1fr}.app-promo-art{display:none}}

/* ---------- contact ---------- */
.contact-wrap{display:grid;grid-template-columns:1.4fr .6fr;gap:20px;margin-top:22px;align-items:start}
@media (max-width:860px){.contact-wrap{grid-template-columns:1fr}}
.office-panel{background:var(--white);border:1px solid var(--line);border-radius:var(--radius);padding:20px;box-shadow:var(--shadow)}
.office-panel h2{font-family:'Noto Naskh Arabic','Times New Roman',serif;color:var(--green);font-size:19px;margin:0 0 12px}
.office-dl{margin:0}
.office-dl dt{color:var(--muted);font-size:13px;margin-top:10px}
.office-dl dd{margin:2px 0 0;font-size:15px;color:var(--ink)}
.office-dl code{background:#f3efe2;padding:1px 5px;border-radius:5px;font-size:12.5px}

/* ---------- footer ---------- */
.site-foot{background:var(--green);color:#D9D3C1;margin-top:40px;border-top:3px solid var(--gold)}
.site-foot .foot-inner{max-width:1120px;margin:0 auto;padding:30px 18px 18px;display:grid;grid-template-columns:1.4fr .8fr 1fr;gap:24px}
.site-foot .foot-brand{color:#fff;font-weight:700;font-size:18px;margin:0 0 6px;display:flex;align-items:center;gap:8px}
.site-foot .foot-brand .mark{width:30px;height:30px;border:1px solid var(--gold);border-radius:8px;display:grid;place-items:center;color:var(--gold);font-family:'Noto Naskh Arabic','Times New Roman',serif}
.site-foot .foot-tag{font-size:14px;margin:0;color:#BFB8A4}
.site-foot .foot-head{color:var(--gold);font-size:14px;margin:0 0 8px;font-weight:600}
.site-foot .foot-col a{display:block;color:#D9D3C1;font-size:14.5px;padding:3px 0}
.site-foot .foot-col a:hover{color:#fff}
.site-foot .office-line{margin:0 0 4px;font-size:14px}
.site-foot .foot-base{max-width:1120px;margin:0 auto;padding:12px 18px 22px;border-top:1px solid rgba(255,255,255,.14);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13px;color:#A9A292}
@media (max-width:800px){.site-foot .foot-inner{grid-template-columns:1fr;gap:18px}}

/* ---------- app ---------- */
.app-main{padding-top:18px}
.app-tabs{display:flex;gap:6px;border-bottom:1px solid var(--line);margin-bottom:16px;flex-wrap:wrap}
.app-tabs .tab{background:transparent;border:0;border-bottom:3px solid transparent;padding:11px 16px;font-family:inherit;font-size:15.5px;font-weight:600;color:var(--muted);cursor:pointer;border-radius:8px 8px 0 0}
.app-tabs .tab.active{color:var(--green);border-bottom-color:var(--gold);background:#f6f2e6}
.drop{border:2px dashed #d8cfb6;border-radius:var(--radius);background:var(--white);padding:26px;text-align:center;margin-bottom:16px;transition:border-color .15s ease,background .15s ease}
.drop.over{border-color:var(--gold);background:#fdf8ea}
.drop-title{margin:0 0 6px;font-weight:700;color:var(--green);font-size:17px}
.lib-bar{display:flex;gap:10px;align-items:center;margin-bottom:14px;flex-wrap:wrap}
.lib-bar input[type=search]{flex:1;min-width:200px;padding:10px 14px;border:1px solid var(--line);border-radius:10px;font-family:inherit;font-size:15px;background:var(--white)}
.lib-count{color:var(--muted);font-size:13.5px}
.lib-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.file-card{display:flex;gap:12px;align-items:flex-start;background:var(--white);border:1px solid var(--line);border-radius:12px;padding:13px;box-shadow:var(--shadow)}
.fc-ico{width:46px;height:46px;border-radius:10px;background:#f6f1e3;display:grid;place-items:center;font-size:20px;position:relative;flex:0 0 auto}
.fc-ext{position:absolute;bottom:-6px;right:-4px;background:var(--green);color:#fff;font-size:9px;padding:1px 4px;border-radius:4px;text-transform:uppercase}
.fc-body{flex:1;min-width:0}
.fc-name{margin:0;font-size:15px;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fc-meta{margin:3px 0 0;font-size:12.5px;color:var(--muted)}
.fc-meta .synced{color:#2f7a52}
.fc-actions{display:flex;flex-direction:column;gap:5px}
.tools-grid,.settings-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}
.tool-card{background:var(--white);border:1px solid var(--line);border-radius:12px;padding:16px;box-shadow:var(--shadow)}
.tool-card h3{margin:0 0 6px;font-family:'Noto Naskh Arabic','Times New Roman',serif;color:var(--green);font-size:18px}
.tool-card input[type=file]{display:block;width:100%;margin:10px 0;font-size:13px;padding:8px;border:1px dashed var(--line);border-radius:9px;background:#fbf9f3}
.tool-card select{width:100%;margin:8px 0;padding:9px;border:1px solid var(--line);border-radius:9px;font-family:inherit}
.mini{font-size:13px;color:var(--muted);display:inline-flex;align-items:center;gap:6px}
.mini input{width:70px;padding:7px;border:1px solid var(--line);border-radius:8px;font-family:inherit}
[hidden]{display:none!important}
.viewer{position:fixed;inset:0;z-index:80;background:#1d2521;display:flex;flex-direction:column}
.viewer[hidden]{display:none!important}
.v-bar{display:flex;align-items:center;gap:10px;padding:10px 14px;background:var(--green);color:#fff;flex-wrap:wrap}
.v-title{font-weight:600;font-size:15px;flex:1;min-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.v-tools{display:flex;align-items:center;gap:6px;color:#fff}
.v-tools .btn.ghost{color:#fff;border-color:rgba(255,255,255,.4)}
.v-zoom,.v-count{font-size:13px;color:#DCD5C2}
.v-stage{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;align-items:center;gap:14px;background:#e9e5da}
.v-page{box-shadow:0 6px 20px rgba(0,0,0,.25);background:#fff;max-width:820px}
.v-img img{max-width:100%;box-shadow:0 6px 20px rgba(0,0,0,.25);background:#fff}
.v-doc{background:#fff;padding:34px 40px;max-width:820px;width:100%;font-family:'Noto Naskh Arabic','Times New Roman',serif;line-height:2;box-shadow:0 6px 20px rgba(0,0,0,.25);border-radius:4px}
.v-doc table{border-collapse:collapse;width:100%}
.v-doc td,.v-doc th{border:1px solid #ccc;padding:6px}
.v-text{background:#fff;padding:24px;max-width:900px;width:100%;white-space:pre-wrap;font-family:ui-monospace,monospace;font-size:14px;line-height:1.8;border-radius:4px}
.v-err{color:#fff;background:#8d2c2c;padding:12px 16px;border-radius:10px}
.v-fallback{background:#fff;padding:24px;border-radius:10px;text-align:center}
.app-hero .hero-actions{margin-top:16px}
@media print{.viewer,.app-tabs,.drop,.lib-bar,.tools-grid,.settings-grid,.site-foot,.topbar{display:none!important}}
"""


def main():
    path = os.path.join(ROOT, "style.css")
    with open(path, encoding="utf-8") as f:
        css = f.read()
    if MARK in css:
        css = css.split(MARK)[0].rstrip() + "\n\n" + CSS
    else:
        css = css.rstrip() + "\n\n" + CSS
    with open(path, "w", encoding="utf-8") as f:
        f.write(css)
    print("style.css", len(css))


if __name__ == "__main__":
    main()
