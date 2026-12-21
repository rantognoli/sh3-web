(function () {
  function trackEvent(eventName, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params || {});
    }
  }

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

  // 2. Interactive Demo Video Player (Chapters + Progress) with Slide fallback
  document.querySelectorAll('.demo-player').forEach(function (player) {
    const video = player.querySelector('.demo-video');
    const tabs = Array.from(player.querySelectorAll('.demo-tab'));
    const playBtn = player.querySelector('.demo-play-btn');
    const progressFill = player.querySelector('.demo-progress-fill');

    if (video && tabs.length > 0) {
      const seekPoints = tabs.map(function (t) {
        return Number(t.getAttribute('data-seek') || '0');
      });

      function setActiveTab(idx) {
        tabs.forEach(function (tab, i) {
          const active = i === idx;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-selected', String(active));
        });
      }

      function syncPlayBtn() {
        if (!playBtn) return;
        const paused = video.paused;
        playBtn.textContent = paused ? '▶ Reproducir demo' : '⏸ Pausar';
        playBtn.setAttribute('aria-pressed', String(!paused));
      }

      tabs.forEach(function (tab, idx) {
        tab.addEventListener('click', function () {
          video.currentTime = seekPoints[idx];
          setActiveTab(idx);
          const p = video.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        });
      });

      if (playBtn) {
        playBtn.addEventListener('click', function () {
          if (video.paused) {
            const p = video.play();
            if (p && typeof p.catch === 'function') p.catch(function () {});
          } else {
            video.pause();
          }
        });
      }

      let playTracked = false;

      video.addEventListener('play', function () {
        syncPlayBtn();
        if (!playTracked) {
          playTracked = true;
          trackEvent('play_demo_video', { page_path: window.location.pathname });
        }
      });
      video.addEventListener('pause', syncPlayBtn);
      video.addEventListener('ended', syncPlayBtn);

      video.addEventListener('timeupdate', function () {
        const cur = video.currentTime || 0;
        const dur = video.duration || 36.5;
        if (progressFill && dur > 0) {
          progressFill.style.width = Math.min(100, (cur / dur) * 100) + '%';
        }
        let activeIdx = 0;
        for (let i = 0; i < seekPoints.length; i += 1) {
          if (cur + 0.2 >= seekPoints[i]) activeIdx = i;
        }
        setActiveTab(activeIdx);
      });

      syncPlayBtn();
      return;
    }

    const slides = Array.from(player.querySelectorAll('.demo-slide'));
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

  // 2b. Interactive 5-Module Showcase Tabs (/plataforma/)
  document.querySelectorAll('[data-module-tabs]').forEach(function (shell) {
    const buttons = Array.from(shell.querySelectorAll('.mod-tab-btn'));
    const panels = Array.from(shell.querySelectorAll('.mod-tab-panel'));
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-mod-target');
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

  // 3. Lightbox zoom for .module-shot screenshots
  const shots = Array.from(document.querySelectorAll('.module-shot img'));
  if (shots.length > 0) {
    const lightbox = document.createElement('div');
    lightbox.className = 'sh3-lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.innerHTML =
      '<div class="sh3-lightbox-inner">' +
      '<button type="button" class="sh3-lightbox-close" aria-label="Cerrar imagen">&times;</button>' +
      '<img src="" alt="" />' +
      '<div class="sh3-lightbox-caption"></div>' +
      '</div>';
    document.body.appendChild(lightbox);

    const lbImg = lightbox.querySelector('img');
    const lbCap = lightbox.querySelector('.sh3-lightbox-caption');
    const lbClose = lightbox.querySelector('.sh3-lightbox-close');

    const closeLb = function () {
      lightbox.classList.remove('is-open');
    };

    shots.forEach(function (img) {
      img.addEventListener('click', function () {
        lbImg.src = img.src;
        lbImg.alt = img.alt || '';
        lbCap.textContent = img.alt || '';
        lightbox.classList.add('is-open');
      });
    });

    lbClose.addEventListener('click', closeLb);
    lightbox.addEventListener('click', function (ev) {
      if (ev.target === lightbox) closeLb();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeLb();
    });
  }

  // 4. Normative Quick Hub Tabs (Backward compatible)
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

  // 5. Real-Time Search Filter on Consulting Detail Pages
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

  // 6. Pricing Billing Toggle (Monthly vs Annual) on /plataforma/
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

  // 7. Smart Contact Form (WhatsApp + Email)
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
      trackEvent('submit_contact_form', {
        method: 'whatsapp',
        service: data.service || 'general',
        page_path: window.location.pathname,
      });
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
        trackEvent('submit_contact_form', {
          method: 'email',
          service: data.service || 'general',
          page_path: window.location.pathname,
        });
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

  // 8. GA4 Key Interaction Tracking
  document.addEventListener('click', function (event) {
    const link = event.target && event.target.closest ? event.target.closest('a') : null;
    if (!link) return;
    const href = String(link.getAttribute('href') || '').trim();
    if (!href) return;
    const text = String(link.textContent || link.getAttribute('aria-label') || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 100);
    const pagePath = window.location.pathname;

    if (href.indexOf('wa.me/') !== -1) {
      trackEvent('click_whatsapp', { link_text: text, page_path: pagePath });
      return;
    }
    if (href.indexOf('mailto:') === 0) {
      trackEvent('click_email', { link_text: text, page_path: pagePath });
      return;
    }
    if (href.indexOf('sh3-demo-production.up.railway.app') !== -1) {
      trackEvent('click_demo', { link_text: text, page_path: pagePath });
      return;
    }
    const cleanHref = href.split('#')[0].split('?')[0];
    if (/\.pdf$/i.test(cleanHref)) {
      const fileName = cleanHref.split('/').pop() || cleanHref;
      trackEvent('download_brochure', {
        file_name: fileName,
        link_text: text,
        page_path: pagePath,
      });
    }
  });
})();
