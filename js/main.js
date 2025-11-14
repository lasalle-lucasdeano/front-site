// Mobile menu toggle
(function () {
  var THEME_KEY = 'site-theme';
  var root = document.documentElement;
  var themeSwitch = document.getElementById('theme-switch');

  function applyTheme(theme) {
    var normalized = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', normalized);
    if (themeSwitch) {
      var isDark = normalized === 'dark';
      themeSwitch.checked = isDark;
      themeSwitch.setAttribute('aria-checked', isDark ? 'true' : 'false');
    }
  }

  var savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme || 'light');

  if (themeSwitch) {
    themeSwitch.addEventListener('change', function () {
      var next = themeSwitch.checked ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  try {
    var currentPath = (location.pathname || '').split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('#')[0];
      if (!href) return;
      var file = href.split('/').pop();
      if (file === currentPath || (currentPath === '' && file === 'index.html')) {
        a.setAttribute('aria-current', 'page');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  } catch (e) {}

  var header = document.querySelector('header.site-header');
  var nav = header ? header.querySelector('.nav') : null;
  var toggle = header ? header.querySelector('#menu-toggle') : null;
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    var links = nav.querySelectorAll('.nav-links a');
    links.forEach(function (link) {
      link.addEventListener('click', function () {
        if (nav.classList.contains('open')) {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  var phoneInput = document.getElementById('telefone');
  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      var digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
      var p1 = digits.slice(0, 2);
      var p2 = digits.length > 10 ? digits.slice(2, 7) : digits.slice(2, 6);
      var p3 = digits.length > 10 ? digits.slice(7, 11) : digits.slice(6, 10);
      var formatted = '';
      if (p1) {
        formatted = '(' + p1;
        if (p1.length === 2) formatted += ') ';
      }
      if (p2) {
        formatted += p2 + (p3 ? '-' : '');
      }
      if (p3) {
        formatted += p3;
      }
      phoneInput.value = formatted;
    });
  }

  var form = document.getElementById('contato-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var statusEl = document.getElementById('form-status');
      var spamTrap = (document.getElementById('website') || {}).value || '';
      if (spamTrap) return; // silent fail for bots
      var nome = (document.getElementById('nome') || {}).value || '';
      var tel = (document.getElementById('telefone') || {}).value || '';
      var placa = (document.getElementById('placa') || {}).value || '';
      var tipo = (document.getElementById('tipo') || {}).value || '';
      var msg = (document.getElementById('mensagem') || {}).value || '';
      var prefWhats = (document.getElementById('pref-whats') || {}).checked || false;

      var plainDigits = tel.replace(/\D/g, '');
      var phoneWa = '5500000000000';
      var text = encodeURIComponent(
        'Olá, sou ' + (nome || 'cliente') + '. ' +
        'Preciso de ajuda com: ' + (tipo || 'Serviço') + '. ' +
        (placa ? 'Placa: ' + placa + '. ' : '') +
        (msg ? 'Mensagem: ' + msg : '')
      );

      if (prefWhats) {
        window.open('https://wa.me/' + phoneWa + '?text=' + text, '_blank');
        if (statusEl) statusEl.textContent = 'Abrimos uma conversa no WhatsApp.';
        return;
      }

      if (statusEl) {
        statusEl.textContent = 'Recebemos sua solicitação. Retornaremos em breve.';
      }
      form.reset();
    });
  }

  (function addCarouselCaptions() {
    var slides = document.querySelectorAll('#gallery .carousel-slide');
    if (!slides || !slides.length) return;
    slides.forEach(function (slide) {
      var img = slide.querySelector('img');
      if (!img) return;
      var text = img.getAttribute('alt') || '';
      if (!text) return;
      if (slide.querySelector('.carousel-caption')) return;
      var caption = document.createElement('div');
      caption.className = 'carousel-caption';
      caption.textContent = text;
      slide.appendChild(caption);
    });
  })();

  (function enhanceBrands() {
    var strip = document.querySelector('.brands-strip');
    if (!strip) return;
    var imgs = Array.prototype.slice.call(strip.querySelectorAll('img'));
    if (!imgs.length) return;
    imgs.forEach(function (img) {
      var src = img.getAttribute('src') || '';
      var name = img.getAttribute('alt') || '';
      var card = document.createElement('div');
      card.className = 'brand-card';
      if (src) card.style.backgroundImage = 'url("' + src + '")';
      card.setAttribute('role', 'img');
      if (name) card.setAttribute('aria-label', name);
      var label = document.createElement('div');
      label.className = 'brand-name';
      label.textContent = name;
      card.appendChild(label);
      strip.insertBefore(card, img);
      img.remove();
    });
  })();

  (function initCarousel() {
    var carousel = document.getElementById('gallery');
    if (!carousel) return;
    var track = carousel.querySelector('.carousel-track');
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.carousel-slide'));
    var btnPrev = carousel.querySelector('.carousel-btn.prev');
    var btnNext = carousel.querySelector('.carousel-btn.next');
    var indicators, dots = [], countEl;
    var index = 0;
    function update() {
      var offset = -index * 100;
      track.style.transform = 'translateX(' + offset + '%)';
      // update indicators
      if (dots && dots.length) {
        dots.forEach(function (d, i) {
          if (i === index) {
            d.classList.add('active');
            d.setAttribute('aria-current', 'true');
          } else {
            d.classList.remove('active');
            d.removeAttribute('aria-current');
          }
        });
      }
      if (countEl) {
        countEl.textContent = (index + 1) + ' / ' + slides.length;
      }
    }
    function go(n) {
      index = (n + slides.length) % slides.length;
      update();
    }
    // Build indicators UI
    if (slides.length) {
      indicators = document.createElement('div');
      indicators.className = 'carousel-indicators';
      // dots
      slides.forEach(function (_, i) {
        var dot = document.createElement('span');
        dot.className = 'carousel-dot';
        dot.setAttribute('role', 'button');
        dot.setAttribute('aria-label', 'Ir para o slide ' + (i + 1) + ' de ' + slides.length);
        dot.addEventListener('click', function () { go(i); });
        indicators.appendChild(dot);
        dots.push(dot);
      });
      // count
      countEl = document.createElement('span');
      countEl.className = 'carousel-count';
      countEl.setAttribute('aria-live', 'polite');
      indicators.appendChild(countEl);
      carousel.appendChild(indicators);
    }
    if (btnPrev) btnPrev.addEventListener('click', function(){ go(index - 1); });
    if (btnNext) btnNext.addEventListener('click', function(){ go(index + 1); });
    var timer = setInterval(function(){ go(index + 1); }, 5000);
    carousel.addEventListener('mouseenter', function(){ clearInterval(timer); });
    carousel.addEventListener('mouseleave', function(){ timer = setInterval(function(){ go(index + 1); }, 5000); });
    update();
  })();

  (function initAccordion() {
    var acc = document.getElementById('faq');
    if (!acc) return;
    acc.querySelectorAll('.accordion-item').forEach(function(item){
      var btn = item.querySelector('.accordion-button');
      if (!btn) return;
      btn.addEventListener('click', function(){
        var expanded = item.getAttribute('aria-expanded') === 'true';
        item.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      });
    });
  })();
})();


