// Demo behaviour for the draft: phone menu and booking form. Nothing is sent anywhere.
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var each = function (s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); };
  var form = $('form'), busy = false, menuOpen = false;
  function show(key, on) {
    each('[data-if="' + key + '"]', function (e) { e.hidden = !on; e.toggleAttribute('hidden', !on); e.style.display = on ? '' : 'none'; });
  }
  function text(key, v) { each('[data-text="' + key + '"]', function (e) { e.textContent = v; }); }
  function menu(on) {
    menuOpen = on; show('open', on); show('closed', !on);
    var b = $('button[data-act="toggle"]');
    if (b) { b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Закрыть меню' : 'Открыть меню'); }
  }
  function mark(id, msg) {
    var el = $('#' + id); text(id + 'Err', msg || ''); show(id + 'Err', !!msg);
    if (id !== 'ok') { el.setAttribute('aria-invalid', !!msg); el.style.borderColor = msg ? '#B3261E' : '#6E8B87'; }
  }
  function check() {
    var name = $('#name').value.trim(), phone = $('#phone').value.trim(), d = phone.replace(/\D/g, ''), e = {};
    if (!name) e.name = 'Напишите, как к вам обращаться';
    if (!d || d === '375') e.phone = 'Напишите номер, на который перезвонить';
    else if (d.indexOf('375') === 0 ? d.length !== 12 : d.indexOf('80') === 0 ? d.length !== 11 : d.length < 9 || d.length > 15) e.phone = 'Проверьте номер: после +375 должно быть 9 цифр';
    if (!$('#ok').checked) e.ok = 'Поставьте отметку: без согласия мы не сможем перезвонить';
    ['name', 'phone', 'ok'].forEach(function (k) { mark(k, e[k]); });
    text('number', phone);
    return ['name', 'phone', 'ok'].filter(function (k) { return e[k]; })[0];
  }
  function submit() {
    if (busy) return;
    var first = check(), b = $('[data-act="submit"]');
    if (first) { $('#' + first).focus(); return; }
    busy = true; b.textContent = 'Отправляем…'; b.setAttribute('aria-busy', 'true');
    setTimeout(function () {
      busy = false; b.textContent = 'Перезвоните мне'; b.setAttribute('aria-busy', 'false');
      show('sent', true); var w = $('[data-if="sent"] [role="dialog"]'); w.focus({ preventScroll: true }); w.scrollIntoView({ block: 'center' });
    }, 900);
  }
  function close(id) { show('sent', false); show('failed', false); $('#' + id).focus(); }
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-act]'); if (!t) return;
    var a = t.getAttribute('data-act');
    if (a === 'toggle') menu(!menuOpen);
    if (a === 'close') close('name');
    if (a === 'fix') close('phone');
  });
  document.addEventListener('keydown', function (ev) {
    var win = $('[data-if="sent"]:not([hidden]) [role="dialog"]');
    if (ev.key === 'Tab' && win) { // keep the keyboard inside the open window
      var f = win.querySelectorAll('a[href],button'), first = f[0], last = f[f.length - 1], at = document.activeElement;
      if (ev.shiftKey && (at === first || at === win)) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && at === last) { ev.preventDefault(); first.focus(); }
    }
    if (ev.key !== 'Escape') return;
    if (menuOpen) { menu(false); $('button[data-act="toggle"]').focus(); }
    else if ($('[data-if="sent"]:not([hidden])')) close('name');
  });
  document.addEventListener('focusin', function (ev) { // tabbing past the open phone menu closes it
    if (menuOpen && !ev.target.closest('header')) menu(false);
  });
  if (form) form.addEventListener('submit', function (ev) { ev.preventDefault(); submit(); });
})();
