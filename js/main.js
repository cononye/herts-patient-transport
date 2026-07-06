/* ============================================================
   Herts Patient Transport — main.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ---- Mobile nav toggle ----
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      mobileNav.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
      hamburger.setAttribute('aria-expanded', isOpen);
    });
    mobileNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileNav.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // ---- Dropdown nav on keyboard / click for accessibility ----
  document.querySelectorAll('.nav-item').forEach(item => {
    const link = item.querySelector('.nav-link');
    if (!link) return;
    link.addEventListener('click', e => {
      if (item.querySelector('.dropdown')) {
        e.preventDefault();
        item.classList.toggle('open');
        const expanded = item.classList.contains('open');
        link.setAttribute('aria-expanded', expanded);
      }
    });
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-item')) {
      document.querySelectorAll('.nav-item.open').forEach(i => i.classList.remove('open'));
    }
  });

  // ---- Active nav link ----
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // ---- FAQ accordion ----
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer   = item.querySelector('.faq-answer');
    if (!question || !answer) return;
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(open => {
        open.classList.remove('open');
        open.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
      }
    });
    question.setAttribute('aria-expanded', 'false');
    question.setAttribute('role', 'button');
    question.setAttribute('tabindex', '0');
    question.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); question.click(); }
    });
  });

  // ---- Smooth scroll to anchor ----
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ---- Form validation (generic) ----
  function validateForm(form) {
    let valid = true;
    form.querySelectorAll('[required]').forEach(field => {
      if (field.type === 'checkbox') {
        if (!field.checked) {
          field.classList.add('is-invalid');
          valid = false;
        } else {
          field.classList.remove('is-invalid');
        }
        return;
      }
      if (!field.value.trim()) {
        field.classList.add('is-invalid');
        valid = false;
      } else {
        field.classList.remove('is-invalid');
      }
    });
    const emailField = form.querySelector('[type="email"]');
    if (emailField && emailField.value) {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim());
      if (!ok) { emailField.classList.add('is-invalid'); valid = false; }
    }
    const phoneField = form.querySelector('[type="tel"]');
    if (phoneField && phoneField.value) {
      const ok = /^[\d\s\+\-\(\)]{7,}$/.test(phoneField.value.trim());
      if (!ok) { phoneField.classList.add('is-invalid'); valid = false; }
    }
    return valid;
  }

  document.querySelectorAll('form[data-validate]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateForm(form)) {
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }
      const btn = form.querySelector('[type="submit"]');
      if (btn) { btn.textContent = 'Sending…'; btn.disabled = true; }
      setTimeout(() => {
        const success = form.nextElementSibling;
        if (success && success.classList.contains('success-message')) {
          form.style.display = 'none';
          success.classList.add('show');
        } else {
          window.location.href = 'thank-you.html';
        }
      }, 900);
    });

    form.querySelectorAll('[required]').forEach(field => {
      field.addEventListener('blur', () => {
        if (!field.value.trim()) {
          field.classList.add('is-invalid');
        } else {
          field.classList.remove('is-invalid');
        }
      });
      field.addEventListener('input', () => field.classList.remove('is-invalid'));
    });
  });

  // ---- Scroll-in animation ----
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.animate-in').forEach(el => io.observe(el));

  // ---- Cookie notice ----
  const cookie = document.getElementById('cookieNotice');
  if (cookie && !localStorage.getItem('hpt-cookie-accept')) {
    cookie.classList.add('show');
    document.getElementById('acceptCookies')?.addEventListener('click', () => {
      localStorage.setItem('hpt-cookie-accept', '1');
      cookie.classList.remove('show');
    });
    document.getElementById('declineCookies')?.addEventListener('click', () => {
      localStorage.setItem('hpt-cookie-accept', '0');
      cookie.classList.remove('show');
    });
  }

  // ---- Sticky header shrink on scroll ----
  const header = document.querySelector('.site-header');
  if (header) {
    let lastY = 0;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > 60) {
        header.style.boxShadow = 'var(--shadow-md)';
      } else {
        header.style.boxShadow = 'var(--shadow-sm)';
      }
      lastY = y;
    }, { passive: true });
  }

  // ---- Conditional form fields ----
  const transportType = document.getElementById('transportType');
  if (transportType) {
    transportType.addEventListener('change', () => {
      const val = transportType.value;
      const stretcherRow = document.getElementById('stretcherRow');
      const weightRow    = document.getElementById('weightRow');
      if (stretcherRow) stretcherRow.style.display = (val === 'stretcher' || val === 'palliative') ? '' : 'none';
      if (weightRow)    weightRow.style.display    = (val === 'stretcher') ? '' : 'none';
    });
  }

  // ---- Phone click tracking (placeholder) ----
  document.querySelectorAll('a[href^="tel:"]').forEach(a => {
    a.addEventListener('click', () => {
      if (typeof gtag === 'function') {
        gtag('event', 'click', { event_category: 'Contact', event_label: 'Phone Call' });
      }
    });
  });

  // ---- Quote form mini (homepage panel) submit ----
  const miniForm = document.getElementById('miniQuoteForm');
  if (miniForm) {
    miniForm.addEventListener('submit', e => {
      e.preventDefault();
      const pu = miniForm.querySelector('[name="pickup"]')?.value?.trim();
      const dest = miniForm.querySelector('[name="destination"]')?.value?.trim();
      const type = miniForm.querySelector('[name="type"]')?.value;
      if (!pu || !dest) {
        alert('Please enter a pick-up and destination postcode.');
        return;
      }
      const params = new URLSearchParams({ pickup: pu, destination: dest, type });
      window.location.href = `book-transport.html?${params}`;
    });
  }

});
