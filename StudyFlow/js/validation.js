(() => {
  'use strict';

  const THEME_KEY = 'studyflow-theme';

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');
  }

  function isStrongPassword(password) {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password || '');
  }

  function normalizeEmail(email) {
    return (email || '').trim().toLowerCase();
  }

  function getPasswordStrength(password) {
    if (!password) {
      return 'empty';
    }

    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasLength = password.length >= 8;

    if (hasLower && hasUpper && hasNumber && hasLength) {
      return 'strong';
    }

    if ((hasLower || hasUpper) && hasNumber && hasLength) {
      return 'medium';
    }

    return 'weak';
  }

  window.StudyFlowValidation = {
    THEME_KEY,
    isValidEmail,
    isStrongPassword,
    normalizeEmail,
    getPasswordStrength
  };
})();
