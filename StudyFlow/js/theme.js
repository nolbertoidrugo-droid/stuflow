(() => {
  'use strict';

  const THEME_KEY = 'studyflow-theme';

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

    if (window.StudyFlowStorage) {
      window.StudyFlowStorage.saveTheme(theme);
    } else {
      localStorage.setItem(THEME_KEY, theme);
    }
  }

  function getStoredTheme() {
    if (window.StudyFlowStorage) {
      return window.StudyFlowStorage.getTheme();
    }

    return localStorage.getItem(THEME_KEY) || 'light';
  }

  function initTheme() {
    const savedTheme = getStoredTheme();
    applyTheme(savedTheme);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTheme);
  } else {
    initTheme();
  }

  window.StudyFlowTheme = {
    THEME_KEY,
    applyTheme,
    getStoredTheme,
    initTheme
  };
})();
