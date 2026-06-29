/**
 * Nexus Studio — Main JavaScript
 * Production-ready ES6+ | Modular | Clean Architecture
 */

'use strict';

/* ═══════════════════════════════════════════════════════════════
   UTILITY FUNCTIONS
═══════════════════════════════════════════════════════════════ */

/** Safely query a single element. Returns null if not found. */
const $ = (selector, scope = document) => scope.querySelector(selector);
/** Safely query all elements. Returns empty NodeList if not found. */
const $$ = (selector, scope = document) => scope.querySelectorAll(selector);

/**
 * Show a toast notification.
 * @param {string} message
 * @param {'success'|'error'} type
 */
const showToast = (message, type = 'success') => {
  const container = $('#toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <i class="ti ti-${type === 'success' ? 'circle-check' : 'alert-circle'} toast-icon ${type}"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));

  // Auto-dismiss
  const dismiss = () => {
    toast.classList.replace('show', 'hide');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  };
  setTimeout(dismiss, 4000);
};

/* ═══════════════════════════════════════════════════════════════
   LOADING SCREEN
═══════════════════════════════════════════════════════════════ */
const initLoadingScreen = () => {
  const screen = $('#loadingScreen');
  if (!screen) return;

  document.body.classList.add('loading');

  window.addEventListener('load', () => {
    setTimeout(() => {
      screen.classList.add('done');
      document.body.classList.remove('loading');
      screen.addEventListener('transitionend', () => screen.remove(), { once: true });
    }, 1600); // wait for animation to finish
  });
};

/* ═══════════════════════════════════════════════════════════════
   SCROLL PROGRESS BAR
═══════════════════════════════════════════════════════════════ */
const initScrollProgress = () => {
  const bar = $('#scrollProgress');
  if (!bar) return;

  const update = () => {
    const scrolled  = window.scrollY;
    const total     = document.documentElement.scrollHeight - window.innerHeight;
    const pct       = total > 0 ? (scrolled / total) * 100 : 0;
    bar.style.width = `${pct}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
};

/* ═══════════════════════════════════════════════════════════════
   STICKY HEADER
═══════════════════════════════════════════════════════════════ */
const initStickyHeader = () => {
  const header = $('#siteHeader');
  if (!header) return;

  const toggle = () => header.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', toggle, { passive: true });
  toggle(); // run on init
};

/* ═══════════════════════════════════════════════════════════════
   DARK / LIGHT MODE
═══════════════════════════════════════════════════════════════ */
const initThemeToggle = () => {
  const html         = document.documentElement;
  const icons        = $$('#themeIcon, #themeIconMobile');
  const toggles      = $$('#themeToggle, #themeToggleMobile');
  const STORAGE_KEY  = 'nx-theme';

  const setTheme = (theme) => {
    html.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
    icons.forEach(icon => {
      icon.className = theme === 'dark' ? 'ti ti-moon' : 'ti ti-sun';
    });
  };

  // Load saved preference or default to dark theme
  const saved  = localStorage.getItem(STORAGE_KEY);
  const defaultTheme = 'dark';
  setTheme(saved || defaultTheme);

  toggles.forEach(btn => {
    btn.addEventListener('click', () => {
      setTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  });
};

/* ═══════════════════════════════════════════════════════════════
   MOBILE HAMBURGER / DRAWER
═══════════════════════════════════════════════════════════════ */
const initMobileMenu = () => {
  const hamburger = $('#hamburger');
  const drawer    = $('#mobileDrawer');
  if (!hamburger || !drawer) return;

  const toggle = (force) => {
    const isOpen = typeof force === 'boolean' ? force : !hamburger.classList.contains('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    drawer.classList.toggle('open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
  };

  hamburger.addEventListener('click', () => toggle());

  // Close on link click
  $$('.mobile-link', drawer).forEach(link => {
    link.addEventListener('click', () => toggle(false));
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
};

/* ═══════════════════════════════════════════════════════════════
   ACTIVE NAV LINKS (IntersectionObserver)
═══════════════════════════════════════════════════════════════ */
const initActiveNav = () => {
  const links   = $$('.nav-link[href^="#"]');
  const sectionIds = [...links].map(l => l.getAttribute('href').slice(1));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-50% 0px -50% 0px', threshold: 0 });

  sectionIds.forEach(id => {
    const el = $(`#${id}`);
    if (el) observer.observe(el);
  });
};

/* ═══════════════════════════════════════════════════════════════
   SMOOTH SCROLL (handles hash links)
═══════════════════════════════════════════════════════════════ */
const initSmoothScroll = () => {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = $(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
};

/* ═══════════════════════════════════════════════════════════════
   SCROLL REVEAL ANIMATIONS
═══════════════════════════════════════════════════════════════ */
const initScrollReveal = () => {
  const elements = $$('.reveal-up, .reveal-left, .reveal-right');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
};

/* ═══════════════════════════════════════════════════════════════
   ANIMATED COUNTERS
═══════════════════════════════════════════════════════════════ */
const initCounters = () => {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const DURATION = 2000;

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const start  = performance.now();

    const step = (now) => {
      const elapsed = Math.min(now - start, DURATION);
      const progress = easeOut(elapsed / DURATION);
      el.textContent = Math.floor(progress * target).toLocaleString();
      if (elapsed < DURATION) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
};

/* ═══════════════════════════════════════════════════════════════
   HERO WORD ROTATOR
═══════════════════════════════════════════════════════════════ */
const initWordRotator = () => {
  const el    = $('#rotatingWord');
  if (!el) return;

  const words = ['products', 'startups', 'platforms', 'ventures', 'futures'];
  let index   = 0;

  const rotate = () => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    setTimeout(() => {
      index = (index + 1) % words.length;
      el.textContent = words[index];
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 300);
  };

  el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
  setInterval(rotate, 3000);
};

/* ═══════════════════════════════════════════════════════════════
   HERO ORB — cursor parallax
═══════════════════════════════════════════════════════════════ */
const initOrbParallax = () => {
  const orb = $('#heroOrb');
  if (!orb || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let raf;
  document.addEventListener('mousemove', (e) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      orb.style.transform = `translate(${x}px, ${y}px)`;
    });
  });
};

/* ═══════════════════════════════════════════════════════════════
   PORTFOLIO FILTER
═══════════════════════════════════════════════════════════════ */
const initPortfolioFilter = () => {
  const buttons = $$('.pf-btn');
  const items   = $$('.portfolio-item');
  if (!buttons.length) return;

  const filter = (category) => {
    items.forEach(item => {
      const match = category === 'all' || item.dataset.category === category;
      item.classList.toggle('hidden', !match);
    });
  };

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filter(btn.dataset.filter);
    });
  });
};

/* ═══════════════════════════════════════════════════════════════
   FAQ ACCORDION
═══════════════════════════════════════════════════════════════ */
const initFAQ = () => {
  $$('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const isOpen  = btn.getAttribute('aria-expanded') === 'true';
      const answer  = btn.nextElementSibling;

      // Close all others
      $$('.faq-q').forEach(b => {
        if (b !== btn) {
          b.setAttribute('aria-expanded', 'false');
          b.nextElementSibling.style.maxHeight = null;
        }
      });

      btn.setAttribute('aria-expanded', String(!isOpen));
      answer.style.maxHeight = isOpen ? null : `${answer.scrollHeight}px`;
    });
  });
};

/* ═══════════════════════════════════════════════════════════════
   PRICING BILLING TOGGLE
═══════════════════════════════════════════════════════════════ */
const initPricingToggle = () => {
  const toggle  = $('#billingToggle');
  if (!toggle) return;

  const amounts = $$('.pc-amount');

  toggle.addEventListener('change', () => {
    const isAnnual = toggle.checked;
    amounts.forEach(el => {
      const val = isAnnual ? el.dataset.annual : el.dataset.monthly;
      // Animate number change
      el.style.transform = 'scale(0.9)';
      el.style.opacity   = '0.5';
      setTimeout(() => {
        el.textContent    = `$${val}`;
        el.style.transform = 'scale(1)';
        el.style.opacity   = '1';
      }, 200);
    });
  });
};

/* ═══════════════════════════════════════════════════════════════
   CONTACT FORM
═══════════════════════════════════════════════════════════════ */
const initContactForm = () => {
  const form       = $('#contactForm');
  if (!form) return;

  const submitBtn  = $('#submitBtn');
  const submitText = $('#submitText');
  const spinner    = $('#submitSpinner');

  /** Show/hide field error */
  const setError = (fieldId, errorId, message) => {
    const field = $(`#${fieldId}`);
    const error = $(`#${errorId}`);
    if (!field || !error) return;
    if (message) {
      field.classList.add('is-invalid');
      error.textContent = message;
      error.classList.add('show');
    } else {
      field.classList.remove('is-invalid');
      error.classList.remove('show');
    }
  };

  /** Client-side validation */
  const validate = (data) => {
    let valid = true;

    const rules = [
      { field: 'cf-name',    error: 'nameError',    test: data.name?.trim().length >= 2,      msg: 'Name must be at least 2 characters.' },
      { field: 'cf-email',   error: 'emailError',   test: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || ''), msg: 'Please enter a valid email address.' },
      { field: 'cf-subject', error: 'subjectError', test: data.subject?.trim().length >= 3,   msg: 'Subject must be at least 3 characters.' },
      { field: 'cf-message', error: 'messageError', test: data.message?.trim().length >= 10,  msg: 'Message must be at least 10 characters.' },
    ];

    rules.forEach(({ field, error, test, msg }) => {
      setError(field, error, test ? '' : msg);
      if (!test) valid = false;
    });

    return valid;
  };

  /** Clear errors on input */
  $$('.form-control', form).forEach(input => {
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
      const errorEl = $(`#${input.id.replace('cf-', '')}Error`);
      if (errorEl) errorEl.classList.remove('show');
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
      name:    $('#cf-name')?.value,
      email:   $('#cf-email')?.value,
      subject: $('#cf-subject')?.value,
      budget:  $('#cf-budget')?.value,
      message: $('#cf-message')?.value,
    };

    if (!validate(data)) return;

    // Show loading state
    submitText.classList.add('d-none');
    spinner.classList.remove('d-none');
    submitBtn.disabled = true;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (res.ok && json.success) {
        showToast(json.message, 'success');
        form.reset();
      } else {
        // Server-side field errors
        if (json.errors) {
          Object.entries(json.errors).forEach(([field, msg]) => {
            setError(`cf-${field}`, `${field}Error`, msg);
          });
        }
        showToast(json.message || 'Something went wrong. Please try again.', 'error');
      }
    } catch (_) {
      showToast('Network error. Please check your connection and try again.', 'error');
    } finally {
      submitText.classList.remove('d-none');
      spinner.classList.add('d-none');
      submitBtn.disabled = false;
    }
  });
};

/* ═══════════════════════════════════════════════════════════════
   NEWSLETTER FORM
═══════════════════════════════════════════════════════════════ */
const initNewsletterForm = () => {
  const form = $('#newsletterForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('#nl-email')?.value?.trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = 'Subscribing…';
    btn.disabled = true;

    try {
      const res  = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();

      if (res.ok && json.success) {
        showToast(json.message, 'success');
        form.reset();
      } else {
        showToast(json.message || 'Something went wrong.', 'error');
      }
    } catch (_) {
      showToast('Network error. Please try again.', 'error');
    } finally {
      btn.textContent = originalText;
      btn.disabled = false;
    }
  });
};

/* ═══════════════════════════════════════════════════════════════
   BACK TO TOP BUTTON
═══════════════════════════════════════════════════════════════ */
const initBackToTop = () => {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 600);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
};

/* ═══════════════════════════════════════════════════════════════
   IMAGE LAZY LOADING (native + fallback observer)
═══════════════════════════════════════════════════════════════ */
const initLazyLoad = () => {
  if ('loading' in HTMLImageElement.prototype) return; // native support

  const images = $$('img[data-src]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  });
  images.forEach(img => observer.observe(img));
};

/* ═══════════════════════════════════════════════════════════════
   PRICING AMOUNT PREFIX FIX
   (Bootstrap strips ::before so we inject $ directly)
═══════════════════════════════════════════════════════════════ */
const fixPricingAmounts = () => {
  $$('.pc-amount').forEach(el => {
    const monthly = el.dataset.monthly;
    if (monthly && !el.textContent.includes('$')) {
      el.textContent = `$${monthly}`;
    }
  });
};

/* ═══════════════════════════════════════════════════════════════
   INIT — DOMContentLoaded
═══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initLoadingScreen();
  initScrollProgress();
  initStickyHeader();
  initThemeToggle();
  initMobileMenu();
  initActiveNav();
  initSmoothScroll();
  initScrollReveal();
  initCounters();
  initWordRotator();
  initOrbParallax();
  initPortfolioFilter();
  initFAQ();
  initPricingToggle();
  initContactForm();
  initNewsletterForm();
  initBackToTop();
  initLazyLoad();
  fixPricingAmounts();
});