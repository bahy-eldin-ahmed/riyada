/* إعدادات المكتب — عدّل القيم هنا مرة واحدة وتظهر في الموقع كله */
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
    if (O.phone) a.setAttribute('href', 'tel:' + O.phone.replace(/\s+/g, '')); else a.closest('p, dd').hidden = true;
  });
  document.querySelectorAll('[data-office="waLink"]').forEach(function (a) {
    if (O.whatsapp) a.setAttribute('href', 'https://wa.me/' + O.whatsapp.replace(/\D/g, '')); else a.closest('p, dd').hidden = true;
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
      return 'طلب تواصل مع مكتب ريادة\n' +
        'الاسم: ' + name + '\n' +
        'التليفون: ' + phone + '\n' +
        'الموضوع: ' + topic + '\n' +
        'التفاصيل: ' + msg;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = build();
      var hint = document.getElementById('contactHint');
      if (O.whatsapp) {
        var url = 'https://wa.me/' + O.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(text);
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
