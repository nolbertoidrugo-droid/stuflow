(() => {
  'use strict';

  const THEME_KEY = 'studyflow-theme';
  const SCROLL_THRESHOLD = 120;

  function init() {
    createMobileNavigation();
    createBackToTopButton();
    setupScrollEffects();
    setupSmoothScroll();
    setupRevealAnimations();
    setupContactForm();
    setupCounters();
    applyStoredTheme();
  }

  function createMobileNavigation() {
    const header = document.querySelector('header.navbar .container');
    const nav = document.querySelector('.nav-links');
    const cta = header ? header.querySelector('.btn') : null;

    if (!header || !nav) return;

    const toggleButton = document.createElement('button');
    toggleButton.type = 'button';
    toggleButton.className = 'btn btn-outline-secondary btn-sm d-md-none ms-2';
    toggleButton.setAttribute('aria-expanded', 'false');
    toggleButton.setAttribute('aria-label', 'Abrir menú');
    toggleButton.innerHTML = '<i class="bi bi-list"></i>';
    toggleButton.addEventListener('click', toggleMobileMenu);

    if (cta) {
      header.insertBefore(toggleButton, cta);
    } else {
      header.appendChild(toggleButton);
    }

    const mobileMenu = document.createElement('div');
    mobileMenu.className = 'mobile-nav d-md-none d-none';
    mobileMenu.setAttribute('aria-label', 'Menú móvil');
    mobileMenu.innerHTML = `
      <div class="container py-3">
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            ${Array.from(nav.querySelectorAll('a'))
              .map((link) => `<a class="d-block py-2 text-muted" href="${link.getAttribute('href')}">${link.textContent}</a>`)
              .join('')}
          </div>
        </div>
      </div>
    `;

    header.parentNode.appendChild(mobileMenu);

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.mobile-nav') && !event.target.closest('.btn-outline-secondary.d-md-none')) {
        closeMobileMenu();
      }
    });
  }

  function toggleMobileMenu() {
    const menu = document.querySelector('.mobile-nav');
    const toggleButton = document.querySelector('.btn-outline-secondary.d-md-none');

    if (!menu || !toggleButton) return;

    const isOpen = menu.classList.contains('d-none');
    menu.classList.toggle('d-none', !isOpen);
    toggleButton.setAttribute('aria-expanded', String(isOpen));
    toggleButton.innerHTML = isOpen ? '<i class="bi bi-x-lg"></i>' : '<i class="bi bi-list"></i>';
  }

  function closeMobileMenu() {
    const menu = document.querySelector('.mobile-nav');
    const toggleButton = document.querySelector('.btn-outline-secondary.d-md-none');

    if (!menu || !toggleButton) return;

    menu.classList.add('d-none');
    toggleButton.setAttribute('aria-expanded', 'false');
    toggleButton.innerHTML = '<i class="bi bi-list"></i>';
  }

  function createBackToTopButton() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-primary rounded-circle position-fixed bottom-0 end-0 m-4 shadow d-none back-to-top-btn';
    button.setAttribute('aria-label', 'Volver arriba');
    button.innerHTML = '<i class="bi bi-arrow-up"></i>';
    button.style.zIndex = '1100';
    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.body.appendChild(button);

    window.addEventListener('scroll', () => {
      button.classList.toggle('d-none', window.scrollY < SCROLL_THRESHOLD);
    });
  }

  function setupScrollEffects() {
    const navbar = document.querySelector('header.navbar');

    if (!navbar) return;

    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY > SCROLL_THRESHOLD;
      navbar.classList.toggle('shadow-sm', scrolled);
      navbar.style.background = scrolled ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.72)';
    });
  }

  function setupSmoothScroll() {
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');

      if (!link) return;

      const targetId = link.getAttribute('href');

      if (!targetId || targetId === '#') {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      closeMobileMenu();
    });
  }

  function setupRevealAnimations() {
    const elements = Array.from(document.querySelectorAll('main section, .hero-card, .hero h1, .hero .hero-text, .hero .hero-actions, .hero .card, .card, .footer'));

    elements.forEach((element) => {
      element.style.opacity = '0';
      element.style.transform = 'translateY(24px)';
      element.style.transition = 'opacity 700ms ease, transform 700ms ease';
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16 });

    elements.forEach((element) => observer.observe(element));
  }

  function setupCounters() {
    const counterElements = Array.from(document.querySelectorAll('.card h3'));

    counterElements.forEach((element) => {
      const text = element.textContent.trim();
      const match = text.match(/^([+\-]?)(\d+(?:\.\d+)?)(.*)$/);

      if (!match) return;

      const prefix = match[1];
      const targetValue = parseFloat(match[2]);
      const suffix = match[3];

      if (Number.isNaN(targetValue)) return;

      element.textContent = `${prefix}0${suffix}`;

      let startTime = null;
      const duration = 1200;

      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentValue = targetValue * eased;
        const display = Number.isInteger(targetValue) ? Math.round(currentValue) : currentValue.toFixed(1);
        element.textContent = `${prefix}${display}${suffix}`;

        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };

      window.requestAnimationFrame(step);
    });
  }

  function setupContactForm() {
    const form = document.querySelector('#contacto form');

    if (!form) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = form.querySelector('#nombre');
      const email = form.querySelector('#email');
      const message = form.querySelector('#mensaje');
      const feedback = document.querySelector('.contact-feedback');

      if (!name || !email || !message) return;

      const nameValue = name.value.trim();
      const emailValue = email.value.trim();
      const messageValue = message.value.trim();

      if (nameValue.length < 2) {
        showContactFeedback('Por favor, ingresa tu nombre.', 'danger');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
        showContactFeedback('Por favor, ingresa un correo electrónico válido.', 'danger');
        return;
      }

      if (messageValue.length < 10) {
        showContactFeedback('Tu mensaje debe tener al menos 10 caracteres.', 'danger');
        return;
      }

      form.reset();
      showContactFeedback('¡Mensaje enviado con éxito! Nos pondremos en contacto pronto.', 'success');
    });

    function showContactFeedback(message, type) {
      if (document.querySelector('.contact-feedback')) {
        document.querySelector('.contact-feedback').remove();
      }

      const alert = document.createElement('div');
      alert.className = `alert alert-${type} contact-feedback mt-3`;
      alert.setAttribute('role', 'alert');
      alert.textContent = message;
      form.appendChild(alert);

      setTimeout(() => {
        alert.remove();
      }, 4000);
    }
  }

  function applyStoredTheme() {
    const storage = window.StudyFlowStorage;
    const savedTheme = storage ? storage.getTheme() : (localStorage.getItem(THEME_KEY) || 'light');
    applyTheme(savedTheme);
    injectThemeToggle(savedTheme);
  }

  function injectThemeToggle(activeTheme) {
    const header = document.querySelector('header.navbar .container');

    if (!header) return;

    const existing = document.querySelector('.theme-toggle');
    if (existing) {
      existing.remove();
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle btn btn-outline-secondary btn-sm ms-2';
    button.setAttribute('aria-label', 'Cambiar tema');
    button.innerHTML = activeTheme === 'dark' ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon"></i>';
    button.addEventListener('click', () => {
      const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      button.innerHTML = nextTheme === 'dark' ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon"></i>';
    });

    const cta = header.querySelector('.btn-primary');
    if (cta) {
      header.insertBefore(button, cta.nextSibling);
    } else {
      header.appendChild(button);
    }
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.body.dataset.theme = theme;
    document.documentElement.style.setProperty('--bg', isDark ? '#0f172a' : '#f6f8fc');
    document.documentElement.style.setProperty('--surface', isDark ? '#111827' : '#ffffff');
    document.documentElement.style.setProperty('--surface-soft', isDark ? '#1f2937' : '#f1f5f9');
    document.documentElement.style.setProperty('--surface-glass', isDark ? 'rgba(17, 24, 39, 0.78)' : 'rgba(255, 255, 255, 0.72)');
    document.documentElement.style.setProperty('--text', isDark ? '#f8fafc' : '#111827');
    document.documentElement.style.setProperty('--muted', isDark ? '#cbd5e1' : '#64748b');
    document.documentElement.style.setProperty('--border', isDark ? '#334155' : '#e2e8f0');
    document.documentElement.style.setProperty('--shadow', isDark ? '0 20px 45px rgba(2, 6, 23, 0.45)' : '0 20px 45px rgba(15, 23, 42, 0.08)');
    document.documentElement.style.setProperty('--shadow-soft', isDark ? '0 12px 30px rgba(2, 6, 23, 0.3)' : '0 12px 30px rgba(15, 23, 42, 0.06)');
    document.body.style.background = isDark
      ? 'radial-gradient(circle at top left, rgba(99, 102, 241, 0.18), transparent 24%), linear-gradient(180deg, #0f172a 0%, #111827 100%)'
      : 'radial-gradient(circle at top left, rgba(79, 70, 229, 0.08), transparent 24%), linear-gradient(180deg, #f9fbff 0%, #f6f8fc 100%)';
    document.body.style.color = isDark ? '#f8fafc' : '#111827';

    const storage = window.StudyFlowStorage;
    if (storage) {
      storage.saveTheme(theme);
    } else {
      localStorage.setItem(THEME_KEY, theme);
    }
  }

  init();
})();
