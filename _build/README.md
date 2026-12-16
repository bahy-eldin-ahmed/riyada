# بناء صفحات الموقع

سكربتات بايثون تُعيد توليد صفحات الموقع (الرئيسية، الخدمات، النماذج، التطبيق، CSS، الأيقونات).

    python3 _build/_gen_icons.py
    python3 _build/_gen_css.py
    python3 _build/_gen_pages.py
    python3 _build/_gen_app.py

تعمل من جذر المستودع (تحتاج مكتبة Pillow للأيقونات).
تحذير: `_gen_app.py` يعيد كتابة app.html و sw.js و office.js — أي تعديل يدوي على office.js (بيانات المكتب/المزامنة) لازم يتحط في السكربت نفسه.
