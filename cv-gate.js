// ============================================================
// CV DOWNLOAD: no name or email. A CV link that offers both files
// (data-cv-fr and data-cv-en) opens a small dialog to pick the
// language (the site's current one is pre-selected), then the
// download starts straight away. A link with a single file just
// downloads.
//
// Each download is logged anonymously to Vera's Google Apps Script:
// which file, the site language and the page. Nothing that identifies
// the visitor is sent. Only the live site logs, so previews and local
// copies don't add lines. The log is fire-and-forget: the download
// never waits for it.
//
// Loaded by index.html. To point it at a new Apps Script deployment,
// only ENDPOINT needs to change.
// ============================================================
(function () {
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzm3Gs4oJj4fzPtIQCeBYCGvEtqUMJIfKyY5I-TueaPmJG_Jwo0XgCGkZeX_AJlhv8I/exec';
  var IS_LIVE = /(^|\.)vsoldatenko\.fr$/.test(location.hostname);

  var TEXT = {
    en: { title: 'Download my CV', intro: 'Choose the language, then the download starts.', cvLang: 'CV language', langFr: 'French', langEn: 'English', langRu: 'Russian', submit: 'Download CV', cancel: 'Cancel' },
    fr: { title: 'Télécharger mon CV', intro: 'Choisissez la langue, puis le téléchargement démarre.', cvLang: 'Langue du CV', langFr: 'Français', langEn: 'Anglais', langRu: 'Russe', submit: 'Télécharger le CV', cancel: 'Annuler' },
    ru: { title: 'Скачать моё резюме', intro: 'Выберите язык, и загрузка начнётся.', cvLang: 'Язык резюме', langFr: 'Французский', langEn: 'Английский', langRu: 'Русский', submit: 'Скачать резюме', cancel: 'Отмена' }
  };

  function currentLang() {
    var lang = document.documentElement.getAttribute('lang');
    return TEXT[lang] ? lang : 'en';
  }

  // Anonymous line in the download log: no name, no email.
  function log(href) {
    if (!ENDPOINT || !IS_LIVE) return;
    var body = new URLSearchParams({ name: '', email: '', website: '', cv: href, page: 'main', lang: currentLang() });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, body)) return;
    } catch (e) {}
    fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', keepalive: true, body: body }).catch(function () {});
  }

  function startDownload(href) {
    log(href);
    var a = document.createElement('a');
    a.href = href;
    a.setAttribute('download', href.split('/').pop());
    a.setAttribute('data-cv-go', '');   // marks our own click so the listener below lets it through (otherwise it loops)
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  var dlg, form, title, intro, langLegend, langFrLabel, langEnLabel, langRuLabel, ruOpt, submitBtn, cancelBtn;
  var pendingLink = null;
  var lastFocus = null;

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'cv-form-dlg';
    dlg.setAttribute('aria-labelledby', 'cv-form-title');
    dlg.innerHTML =
      '<form class="cv-form">' +
        '<h3 id="cv-form-title"></h3>' +
        '<p class="cv-form-intro"></p>' +
        '<fieldset class="cv-form-lang"><legend></legend>' +
          '<label><input type="radio" name="cv-lang" value="fr"><span data-cv-lang-fr></span></label>' +
          '<label><input type="radio" name="cv-lang" value="en"><span data-cv-lang-en></span></label>' +
          '<label data-cv-ru-opt><input type="radio" name="cv-lang" value="ru"><span data-cv-lang-ru></span></label>' +
        '</fieldset>' +
        '<div class="cv-form-actions">' +
          '<button type="button" class="btn btn-secondary" data-cv-cancel></button>' +
          '<button type="submit" class="btn btn-primary" data-cv-submit></button>' +
        '</div>' +
      '</form>';
    document.body.appendChild(dlg);

    form = dlg.querySelector('form');
    title = form.querySelector('h3');
    intro = form.querySelector('.cv-form-intro');
    langLegend = form.querySelector('legend');
    langFrLabel = form.querySelector('[data-cv-lang-fr]');
    langEnLabel = form.querySelector('[data-cv-lang-en]');
    langRuLabel = form.querySelector('[data-cv-lang-ru]');
    ruOpt = form.querySelector('[data-cv-ru-opt]');
    submitBtn = form.querySelector('[data-cv-submit]');
    cancelBtn = form.querySelector('[data-cv-cancel]');

    cancelBtn.addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });   // a click outside the window
    // runs for Cancel, Escape and a click outside alike; the browser gives focus back to the link
    dlg.addEventListener('close', function () { pendingLink = null; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); });
    form.addEventListener('submit', submit);
  }

  function hasChoice(link) {
    return link.hasAttribute('data-cv-fr') && link.hasAttribute('data-cv-en');
  }

  function open(link) {
    if (!dlg) build();
    var t = TEXT[currentLang()];
    title.textContent = t.title;
    intro.textContent = t.intro;
    langLegend.textContent = t.cvLang;
    langFrLabel.textContent = t.langFr;
    langEnLabel.textContent = t.langEn;
    langRuLabel.textContent = t.langRu;
    ruOpt.hidden = !link.hasAttribute('data-cv-ru');   // the Russian CV is offered only where the link has one
    submitBtn.textContent = t.submit;
    cancelBtn.textContent = t.cancel;
    var checked = form.querySelector('input[name="cv-lang"][value="' + (currentLang() === 'ru' && link.hasAttribute('data-cv-ru') ? 'ru' : currentLang() === 'fr' ? 'fr' : 'en') + '"]');
    checked.checked = true;
    pendingLink = link;
    lastFocus = document.activeElement;
    dlg.showModal();
    checked.focus();
  }

  function close() { dlg.close(); }

  function submit(e) {
    e.preventDefault();
    var link = pendingLink;
    if (!link) return;
    var picked = form.querySelector('input[name="cv-lang"]:checked');
    var href = link.getAttribute('data-cv-' + (picked ? picked.value : 'en'));
    close();
    startDownload(href);
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[download][href$=".pdf"]:not([data-cv-go])');
    if (!link) return;
    e.preventDefault();
    if (hasChoice(link)) open(link);
    else startDownload(link.getAttribute('href'));
  });
})();
