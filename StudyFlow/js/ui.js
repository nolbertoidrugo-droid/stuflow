(() => {
  'use strict';

  const storage = window.StudyFlowStorage || null;

  function getCurrentSession() {
    return storage ? storage.getSession() : null;
  }

  function getShortName(name) {
    if (!name) {
      return 'S';
    }

    const parts = String(name).trim().split(/\s+/);
    if (parts.length <= 1) {
      return parts[0].slice(0, 1).toUpperCase();
    }

    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  function syncUserIdentity() {
    const session = getCurrentSession();
    const displayName = session?.name || 'Usuario';
    const initials = getShortName(displayName);

    document.querySelectorAll('#user-name').forEach((element) => {
      element.textContent = displayName;
    });

    document.querySelectorAll('#user-avatar').forEach((element) => {
      element.textContent = initials;
    });
  }

  function activateNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    document.querySelectorAll('.sidebar-link').forEach((link) => {
      const href = link.getAttribute('href') || '';
      const hrefPage = href.split('/').pop() || '';
      const isActive = hrefPage === currentPage || (currentPage === 'index.html' && hrefPage === 'index.html');

      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function closeSidebar() {
    document.body.classList.remove('sidebar-open');
    document.querySelectorAll('#sidebar-toggle').forEach((toggle) => {
      toggle.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('#sidebar-backdrop').forEach((backdrop) => {
      backdrop.setAttribute('aria-hidden', 'true');
    });
  }

  function syncSidebarState() {
    if (window.innerWidth > 992) {
      closeSidebar();
    }
  }

  function attachSidebarHandlers() {
    document.querySelectorAll('#sidebar-toggle').forEach((button) => {
      if (button.dataset.uiBound === 'true') {
        return;
      }

      button.dataset.uiBound = 'true';
      button.addEventListener('click', () => {
        const expanded = button.getAttribute('aria-expanded') === 'true';
        const nextExpanded = !expanded;
        button.setAttribute('aria-expanded', String(nextExpanded));
        document.body.classList.toggle('sidebar-open', nextExpanded);

        document.querySelectorAll('#sidebar-backdrop').forEach((backdrop) => {
          backdrop.setAttribute('aria-hidden', String(!nextExpanded));
        });
      });
    });

    document.querySelectorAll('#sidebar-backdrop').forEach((backdrop) => {
      if (backdrop.dataset.uiBound === 'true') {
        return;
      }

      backdrop.dataset.uiBound = 'true';
      backdrop.addEventListener('click', () => {
        closeSidebar();
      });
    });

    document.querySelectorAll('#logout-button').forEach((button) => {
      if (button.dataset.uiBound === 'true') {
        return;
      }

      button.dataset.uiBound = 'true';
      button.addEventListener('click', (event) => {
        event.preventDefault();
        if (storage) {
          storage.clearSession();
        } else {
          localStorage.removeItem('studyflow-session');
        }
        window.location.href = 'login.html';
      });
    });

    window.removeEventListener('resize', syncSidebarState);
    window.addEventListener('resize', syncSidebarState);
  }

  function init() {
    attachSidebarHandlers();
    syncUserIdentity();
    activateNavLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.addEventListener('studyflow:session-updated', syncUserIdentity);
  window.addEventListener('studyflow:profile-updated', syncUserIdentity);

  window.StudyFlowUI = {
    init,
    syncUserIdentity,
    activateNavLink,
    attachSidebarHandlers,
    getShortName
  };
})();
