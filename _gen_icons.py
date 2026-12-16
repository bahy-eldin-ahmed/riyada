# -*- coding: utf-8 -*-
import glob, os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(ROOT, 'icons'), exist_ok=True)
cands = sorted(glob.glob('/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf')) + \
        sorted(glob.glob('/usr/share/fonts/truetype/noto/NotoNaskhArabic*.ttf')) + \
        sorted(glob.glob('/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf')) + \
        sorted(glob.glob('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'))
font_path = cands[0] if cands else None
print('font:', font_path)

def make(size, pad_ratio, out, bg='#0B3D2E', fg='#C8A24A'):
    S = size * 4
    img = Image.new('RGB', (S, S), bg)
    d = ImageDraw.Draw(img)
    inset = int(S * pad_ratio)
    r = int(S * 0.16)
    d.rounded_rectangle([inset, inset, S - inset, S - inset], radius=r, outline=fg, width=max(2, int(S * 0.012)))
    ch = 'ر'
    fs = int(S * 0.5)
    try:
        font = ImageFont.truetype(font_path, fs) if font_path else ImageFont.load_default()
    except Exception:
        font = ImageFont.load_default()
    bbox = d.textbbox((0, 0), ch, font=font)
    w = bbox[2] - bbox[0]; h = bbox[3] - bbox[1]
    d.text(((S - w) / 2 - bbox[0], (S - h) / 2 - bbox[1] - S * 0.02), ch, font=font, fill=fg)
    img = img.resize((size, size), Image.LANCZOS)
    img.save(os.path.join(ROOT, 'icons', out))
    print('wrote', out)

make(192, 0.08, 'icon-192.png')
make(512, 0.08, 'icon-512.png')
make(512, 0.20, 'icon-512-maskable.png')
make(180, 0.08, 'icon-180.png')
