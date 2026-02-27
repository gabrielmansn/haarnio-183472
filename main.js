'use strict';

/* ── Header scroll shadow ── */
(function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ── Hamburger menu ── */
(function initHamburger() {
  const btn  = document.querySelector('.nav__hamburger');
  const menu = document.getElementById('nav-menu');
  if (!btn || !menu) return;

  const closeMenu = () => {
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  btn.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (e) => {
    if (!btn.contains(e.target) && !menu.contains(e.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
})();

/* ── Scroll reveal ── */
(function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.service-card, .about-grid, .contact-grid, .pricing-table, .section__header, .pricing-note'
  );

  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('visible'));
    return;
  }

  targets.forEach(el => el.classList.add('reveal'));

  // Stagger delay for grid children
  document.querySelectorAll('.services-grid').forEach(grid => {
    Array.from(grid.children).forEach((child, i) => {
      child.style.transitionDelay = (i * 80) + 'ms';
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach(el => observer.observe(el));
})();

/* ── Contact form ── */
(function initContactForm() {
  const form      = document.getElementById('contact-form');
  const feedback  = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('submit-btn');
  if (!form || !feedback || !submitBtn) return;

  const btnText    = submitBtn.querySelector('.btn__text');
  const btnLoading = submitBtn.querySelector('.btn__loading');

  const showFeedback = (message, type) => {
    feedback.textContent = message;
    feedback.className   = 'form-feedback ' + type;
    feedback.hidden      = false;
    feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const clearErrors = () => {
    form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  };

  const validateForm = () => {
    let valid = true;
    clearErrors();

    const name    = form.querySelector('#name');
    const email   = form.querySelector('#email');
    const message = form.querySelector('#message');

    if (!name.value.trim()) {
      name.classList.add('error');
      valid = false;
    }

    if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.classList.add('error');
      valid = false;
    }

    if (!message.value.trim()) {
      message.classList.add('error');
      valid = false;
    }

    return valid;
  };

  const setLoading = (loading) => {
    submitBtn.disabled = loading;
    if (btnText)    btnText.hidden    = loading;
    if (btnLoading) btnLoading.hidden = !loading;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showFeedback('Tarkista merkityt kentät.', 'error');
      return;
    }

    setLoading(true);
    feedback.hidden = true;

    try {
      const response = await fetch(form.action, {
        method:  'POST',
        body:    new FormData(form),
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        showFeedback('Viesti lähetetty. Vastataan arkisin 8–16.', 'success');
        form.reset();
      } else {
        let msg = 'Jokin meni pieleen. Yritä uudelleen tai soita suoraan.';
        try {
          const json = await response.json();
          if (json.errors && json.errors.length) {
            msg = json.errors.map(err => err.message).join(', ');
          }
        } catch (_) { /* käytä oletusviestiä */ }
        showFeedback(msg, 'error');
      }
    } catch (_) {
      showFeedback('Verkkovirhe. Tarkista yhteys ja yritä uudelleen.', 'error');
    } finally {
      setLoading(false);
    }
  });

  // Poista kenttävirhe kirjoittaessa
  form.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('input', () => {
      field.classList.remove('error');
      if (!form.querySelector('.error')) {
        feedback.hidden = true;
      }
    });
  });
})();

/* ── Footer year ── */
(function initFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
})();