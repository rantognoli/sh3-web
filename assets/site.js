(function () {
  // 1. Mobile Navigation Menu
  const menuButton = document.querySelector('.menu-button');
  const navigation = document.querySelector('.main-nav');
  if (menuButton && navigation) {
    const closeMenu = function () {
      navigation.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
      const icon = menuButton.querySelector('.menu-icon');
      if (icon) icon.textContent = '☰';
    };

    menuButton.addEventListener('click', function () {
      const open = navigation.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded', String(open));
      const icon = menuButton.querySelector('.menu-icon');
      if (icon) icon.textContent = open ? '✕' : '☰';
    });

    navigation.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeMenu();
    });
  }

  // 2. Interactive Demo Player (Guided Tour)
  document.querySelectorAll('.demo-player').forEach(function (player) {
    const slides = Array.from(player.querySelectorAll('.demo-slide'));
    const tabs = Array.from(player.querySelectorAll('.demo-tab'));
    const playBtn = player.querySelector('.demo-play-btn');
    const progressFill = player.querySelector('.demo-progress-fill');
    if (slides.length === 0 || tabs.length === 0) return;

    let current = 0;
    let playing = true;
    let hovered = false;
    let timerId = null;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, idx) {
        slide.classList.toggle('is-active', idx === current);
      });
      tabs.forEach(function (tab, idx) {
        const active = idx === current;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      if (progressFill) {
        const pct = ((current + 1) / slides.length) * 100;
        progressFill.style.width = pct + '%';
      }
    }

    function updatePlayBtn() {
      if (!playBtn) return;
      playBtn.textContent = playing ? '⏸ Pausar tour' : '▶ Reproducir tour';
      playBtn.setAttribute('aria-pressed', String(!playing));
    }

    function startAuto() {
      if (timerId) window.clearInterval(timerId);
      timerId = window.setInterval(function () {
        if (playing && !hovered) {
          showSlide(current + 1);
        }
      }, 5500);
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        showSlide(idx);
        startAuto();
      });
    });

    if (playBtn) {
      playBtn.addEventListener('click', function () {
        playing = !playing;
        updatePlayBtn();
      });
    }

    player.addEventListener('mouseenter', function () {
      hovered = true;
    });
    player.addEventListener('mouseleave', function () {
      hovered = false;
    });

    showSlide(0);
    updatePlayBtn();
    startAuto();
  });

  // 3. Normative Quick Hub Tabs (Home)
  document.querySelectorAll('.norm-hub').forEach(function (hub) {
    const buttons = Array.from(hub.querySelectorAll('.norm-tab-btn'));
    const panels = Array.from(hub.querySelectorAll('.norm-panel'));
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-target');
        buttons.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        panels.forEach(function (p) {
          p.classList.toggle('is-active', p.id === target);
        });
      });
    });
  });

  // 4. Real-Time Search Filter on Consulting Detail Pages
  const searchInput = document.querySelector('.detail-search-input');
  const cards = Array.from(document.querySelectorAll('.details-stack .detail-card'));
  if (searchInput && cards.length > 0) {
    const countLabel = document.querySelector('.detail-count-label');
    const clearBtn = document.querySelector('.detail-clear-btn');

    function applyFilter() {
      const q = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;
      cards.forEach(function (card) {
        const haystack = (card.textContent || '').toLowerCase();
        const match = !q || haystack.includes(q);
        card.classList.toggle('is-hidden', !match);
        if (match) visibleCount += 1;
      });
      if (countLabel) {
        countLabel.textContent =
          visibleCount + ' de ' + cards.length + ' servicios visibles';
      }
      if (clearBtn) {
        clearBtn.hidden = !q;
      }
    }

    searchInput.addEventListener('input', applyFilter);
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        searchInput.value = '';
        applyFilter();
        searchInput.focus();
      });
    }
    applyFilter();
  }

  // 5. Pricing Billing Toggle (Monthly vs Annual) on /plataforma/
  const billingButtons = Array.from(document.querySelectorAll('.billing-btn'));
  if (billingButtons.length > 0) {
    const priceEls = Array.from(document.querySelectorAll('.price-amount[data-monthly]'));
    const noteEls = Array.from(document.querySelectorAll('.price-note[data-monthly-note]'));

    function setCycle(cycle) {
      billingButtons.forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-cycle') === cycle);
      });
      priceEls.forEach(function (el) {
        el.textContent = el.getAttribute(cycle === 'annual' ? 'data-annual' : 'data-monthly') || '';
      });
      noteEls.forEach(function (el) {
        el.textContent = el.getAttribute(cycle === 'annual' ? 'data-annual-note' : 'data-monthly-note') || '';
      });
    }

    billingButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setCycle(btn.getAttribute('data-cycle') || 'monthly');
      });
    });
  }

  // 6. Smart Contact Form (WhatsApp + Email)
  const form = document.querySelector('.contact-form');
  if (form) {
    const status = form.querySelector('.form-status');
    const emailBtn = form.querySelector('.btn-send-email');

    function collectFormData() {
      const name = String(form.querySelector('[name="nombre"]')?.value || '').trim();
      const company = String(form.querySelector('[name="empresa"]')?.value || '').trim();
      const service = String(form.querySelector('[name="servicio"]')?.value || '').trim();
      const message = String(form.querySelector('[name="mensaje"]')?.value || '').trim();
      if (!name || !message) {
        if (status) {
          status.textContent = 'Completá tu nombre y una breve descripción de lo que necesitan.';
        }
        return null;
      }
      const lines = [
        'Hola SH3 Consultores, quisiera solicitar una propuesta / demo.',
        'Nombre: ' + name,
        company ? 'Empresa: ' + company : '',
        service ? 'Interés: ' + service : '',
        'Consulta: ' + message,
      ].filter(Boolean);
      return { name, company, service, message, body: lines.join('\n') };
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const data = collectFormData();
      if (!data) return;
      if (status) status.textContent = 'Abriendo WhatsApp con tu consulta preparada…';
      window.open(
        'https://wa.me/5491163375750?text=' + encodeURIComponent(data.body),
        '_blank',
        'noopener,noreferrer'
      );
    });

    if (emailBtn) {
      emailBtn.addEventListener('click', function () {
        const data = collectFormData();
        if (!data) return;
        const subject =
          'Consulta SH3' +
          (data.service ? ' - ' + data.service : '') +
          (data.company ? ' (' + data.company + ')' : '');
        if (status) status.textContent = 'Abriendo tu cliente de correo hacia info@sh3.com.ar…';
        window.location.href =
          'mailto:info@sh3.com.ar?subject=' +
          encodeURIComponent(subject) +
          '&body=' +
          encodeURIComponent(data.body);
      });
    }
  }
})();
