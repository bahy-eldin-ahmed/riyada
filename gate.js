/* بوابة كلمة السر — مكتب ريادة
   لتغيير كلمة السر: افتح _source/gate-tool.html، اكتب الكلمة الجديدة،
   وخد القيمة اللي بتطلع وحطها مكان القيمة اللي تحت. */
window.GATE = {
  enabled: true,
  hash: 'g1nir063',
  label: 'مكتب ريادة'
};

(function () {
  var G = window.GATE;
  if (!G || !G.enabled) return;
  try {
    if (localStorage.getItem('riyada.gate.ok') === G.hash) return;
  } catch (e) { }
  document.documentElement.classList.add('locked');
})();
