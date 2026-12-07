/* =========================================================
   Smile Line — main.js
   1) language switch (AR default, remembered)
   2) mobile nav + sticky header
   3) GSAP scroll + hero animation
   4) demo-only form handling (nothing is sent or stored)
   ========================================================= */
(function () {
  'use strict';

  var STORAGE_KEY = 'smileline-lang';
  var html = document.documentElement;

  /* ---------- 1. Language ---------- */
  var langButtons = Array.prototype.slice.call(document.querySelectorAll('.lang-opt'));
  var titleEl = document.querySelector('title');
  var metaDesc = document.querySelector('meta[name="description"]');

  function pick(lang, ar, en) {
    return lang === 'en' ? en : ar;
  }

  function applyLang(lang) {
    lang = lang === 'en' ? 'en' : 'ar';
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');

    // text nodes: skip wrappers that contain their own translatable children
    var nodes = document.querySelectorAll('[data-ar]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.querySelector('[data-ar]')) continue;
      var value = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-ar');
      if (value !== null) el.innerHTML = value;
    }

    // placeholders
    var phs = document.querySelectorAll('[data-ar-ph]');
    for (var j = 0; j < phs.length; j++) {
      var p = phs[j];
      p.setAttribute('placeholder', lang === 'en' ? p.getAttribute('data-en-ph') : p.getAttribute('data-ar-ph'));
    }

    if (titleEl) {
      document.title = lang === 'en' ? titleEl.getAttribute('data-en') : titleEl.getAttribute('data-ar');
    }
    if (metaDesc) {
      metaDesc.setAttribute('content', lang === 'en' ? metaDesc.getAttribute('data-en') : metaDesc.getAttribute('data-ar'));
    }

    for (var k = 0; k < langButtons.length; k++) {
      langButtons[k].classList.toggle('is-active', langButtons[k].getAttribute('data-lang') === lang);
    }

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    document.dispatchEvent(new CustomEvent('smileline:lang', { detail: { lang: lang } }));
  }

  var saved = 'ar';
  try { saved = localStorage.getItem(STORAGE_KEY) || 'ar'; } catch (e) {}
  applyLang(saved);

  var toggle = document.getElementById('langToggle');
  var langPicker = document.getElementById('langPicker');

  function closeLangMenu() {
    if (!langPicker || !toggle) return;
    langPicker.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  if (toggle && langPicker) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = langPicker.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (!langPicker.contains(e.target)) closeLangMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLangMenu();
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('.lang-opt'), function (btn) {
    btn.addEventListener('click', function () {
      applyLang(btn.getAttribute('data-lang'));
      closeLangMenu();
    });
  });

  /* ---------- 2. Header + mobile nav ---------- */
  var header = document.getElementById('siteHeader');
  var nav = document.getElementById('siteNav');
  var burger = document.getElementById('navBurger');

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-solid', window.scrollY > 40 || document.body.classList.contains('nav-open'));
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function closeNav() {
    if (!nav || !burger) return;
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
    onScroll();
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('nav-open', open);
      onScroll();
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------- 4. Demo-only interactions ---------- */
  var toast = document.createElement('div');
  toast.className = 'demo-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  var toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 4200);
  }

  document.addEventListener('click', function (e) {
    var target = e.target.closest('[data-demo-action]');
    if (!target) return;
    e.preventDefault();
    var lang = html.getAttribute('lang');
    showToast(pick(lang,
      'دي صفحة نموذج — الزرار مش متوصل بعيادة حقيقية.',
      'This is a demo page — the button is not connected to a real clinic.'));
  });

  var form = document.getElementById('bookingForm');
  var status = document.getElementById('formStatus');
  if (form && status) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var lang = html.getAttribute('lang');
      var name = form.querySelector('#bfName');
      var phone = form.querySelector('#bfPhone');
      status.hidden = false;
      status.classList.remove('is-error');

      if (!name.value.trim() || !/^[0-9+\s()-]{7,}$/.test(phone.value.trim())) {
        status.classList.add('is-error');
        status.textContent = pick(lang,
          'اكتب الاسم ورقم موبايل صحيح (أرقام بس) عشان نجرب الفاليديشن.',
          'Enter a name and a valid phone number (digits only) to try the validation.');
        return;
      }
      status.textContent = pick(lang,
        'شكرًا ' + name.value.trim() + ' — الطلب اتحقق منه بنجاح، بس الصفحة دي نموذج: مفيش بيانات اتبعتت ولا اتخزنت في أي مكان.',
        'Thanks ' + name.value.trim() + ' — the request validated, but this page is a demo: nothing was sent or stored anywhere.');
      form.reset();
    });
  }

  /* ---------- 3. GSAP ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';

  function finalCounts() {
    document.querySelectorAll('[data-count]').forEach(function (el) {
      el.textContent = el.getAttribute('data-count');
    });
  }

  if (!hasGsap || reduce) {
    finalCounts();
    return;
  }

  var gsap = window.gsap;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  /* hero: overlay, headline blocks, tooth drawing */
  var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  tl.from('.hero-overlay', { opacity: 0, duration: 1.1 }, 0)
    .from('.hero-bg img', { scale: 1.16, duration: 1.8, ease: 'power2.out' }, 0);

  var outline = document.querySelector('.hero-tooth .tooth-outline');
  if (outline && outline.getTotalLength) {
    var len = outline.getTotalLength();
    gsap.set(outline, { strokeDasharray: len, strokeDashoffset: len });
    tl.to(outline, { strokeDashoffset: 0, duration: 1.7, ease: 'power2.inOut' }, 0.15);
  }
  tl.to('.hero-tooth .tooth-fill', { opacity: 0.06, duration: 0.8 }, 0.9)
    .from('.hero-tooth .spark', { scale: 0, opacity: 0, transformOrigin: '50% 50%', duration: 0.5, stagger: 0.16, ease: 'back.out(2)' }, 1.1);

  tl.from('.hero-inner > *', { y: 26, opacity: 0, duration: 0.75, stagger: 0.09 }, 0.25)
    .from('.hero-scroll', { opacity: 0, duration: 0.6 }, 1.1);

  /* hero parallax */
  if (window.ScrollTrigger) {
    gsap.to('.hero-bg img', {
      yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    /* reveal on scroll */
    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
      gsap.from(el, {
        y: 28, opacity: 0, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    gsap.utils.toArray('[data-reveal-group]').forEach(function (group) {
      gsap.from(group.children, {
        y: 30, opacity: 0, duration: 0.65, stagger: 0.09, ease: 'power2.out',
        scrollTrigger: { trigger: group, start: 'top 86%', once: true }
      });
    });

    /* before / after sliders */
    Array.prototype.forEach.call(document.querySelectorAll('.ba'), function (ba) {
      var range = ba.querySelector('.ba-range');
      if (!range) return;
      var sync = function () { ba.style.setProperty('--p', range.value + '%'); };
      range.addEventListener('input', sync);
      range.addEventListener('change', sync);
      sync();
    });

    /* counters */
    gsap.utils.toArray('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var decimals = (el.getAttribute('data-count').split('.')[1] || '').length;
      var obj = { v: 0 };
      el.textContent = '0';
      gsap.to(obj, {
        v: target, duration: 1.4, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: function () { el.textContent = obj.v.toFixed(decimals); },
        onComplete: function () { el.textContent = target.toFixed(decimals); }
      });
    });
  }
})();
