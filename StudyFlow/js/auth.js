(() => {
  'use strict';

  const LOGIN_PAGE = 'login.html';
  const DASHBOARD_PAGE = 'dashboard.html';
  const STATISTICS_PAGE = 'estadisticas.html';
  const REGISTER_PAGE = 'registro.html';

  const storage = window.StudyFlowStorage;

  function getStoredUsers() {
    return storage ? storage.getUsers() : [];
  }

  function saveUsers(users) {
    if (storage) {
      storage.saveUsers(users);
    }
  }

  function getCurrentSession() {
    return storage ? storage.getSession() : null;
  }

  function saveSession(session) {
    if (storage) {
      storage.saveSession(session);
    }
  }

  function clearSession() {
    if (storage) {
      storage.clearSession();
    }
  }

  const validation = window.StudyFlowValidation;

  function isValidEmail(email) {
    return validation ? validation.isValidEmail(email) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isStrongPassword(password) {
    return validation ? validation.isStrongPassword(password) : /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);
  }

  function getCurrentPage() {
    return window.location.pathname.split('/').pop() || 'index.html';
  }

  function ensureFieldFeedback(input) {
    const container = input.parentElement;
    if (!container) {
      return null;
    }

    let feedback = container.querySelector('.invalid-feedback');
    if (!feedback) {
      feedback = document.createElement('div');
      feedback.className = 'invalid-feedback';
      feedback.setAttribute('role', 'alert');
      feedback.setAttribute('aria-live', 'polite');
      container.appendChild(feedback);
    }

    return feedback;
  }

  function setFieldError(input, message) {
    if (!input) {
      return;
    }

    input.classList.remove('is-valid');
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');

    const feedback = ensureFieldFeedback(input);
    if (feedback) {
      feedback.textContent = message;
      feedback.style.display = 'block';
    }
  }

  function setFieldSuccess(input) {
    if (!input) {
      return;
    }

    input.classList.remove('is-invalid');
    input.classList.add('is-valid');
    input.setAttribute('aria-invalid', 'false');

    const feedback = ensureFieldFeedback(input);
    if (feedback) {
      feedback.textContent = '';
      feedback.style.display = 'none';
    }
  }

  function clearFieldErrors(form) {
    const inputs = form.querySelectorAll('input, select, textarea');

    inputs.forEach((input) => {
      input.classList.remove('is-invalid');
      input.classList.remove('is-valid');
      input.setAttribute('aria-invalid', 'false');

      const feedback = input.parentElement?.querySelector('.invalid-feedback');
      if (feedback) {
        feedback.textContent = '';
        feedback.style.display = 'none';
      }
    });
  }

  function togglePasswordVisibility(input, button) {
    if (!input || !button) {
      return;
    }

    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    button.textContent = isPassword ? 'Ocultar' : 'Mostrar';
    button.setAttribute('aria-pressed', String(isPassword));
  }

  function initLoginPage() {
    const form = document.querySelector('form');
    const passwordInput = document.getElementById('password');
    const toggleButton = document.getElementById('toggle-password');
    const rememberCheckbox = document.getElementById('remember');
    const emailInput = document.getElementById('email');

    if (!form || !passwordInput || !emailInput) {
      return;
    }

    if (toggleButton) {
      toggleButton.addEventListener('click', () => togglePasswordVisibility(passwordInput, toggleButton));
    }

    const rememberedEmail = storage ? storage.getRememberedEmail() : null;
    if (rememberedEmail) {
      emailInput.value = rememberedEmail;
      if (rememberCheckbox) {
        rememberCheckbox.checked = true;
      }
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      clearFieldErrors(form);

      const email = emailInput.value.trim();
      const password = passwordInput.value.trim();
      const remember = rememberCheckbox ? rememberCheckbox.checked : false;

      let hasError = false;

      if (!email) {
        setFieldError(emailInput, 'El correo electrónico es obligatorio.');
        hasError = true;
      } else if (!isValidEmail(email)) {
        setFieldError(emailInput, 'Ingresa un correo electrónico válido.');
        hasError = true;
      }

      if (!password) {
        setFieldError(passwordInput, 'La contraseña es obligatoria.');
        hasError = true;
      }

      if (hasError) {
        return;
      }

      const users = getStoredUsers();
      const user = users.find((item) => item.email.toLowerCase() === email.toLowerCase());

      if (!user) {
        setFieldError(emailInput, 'No existe una cuenta registrada con este correo.');
        return;
      }

      if (user.password !== password) {
        setFieldError(passwordInput, 'La contraseña es incorrecta.');
        return;
      }

      const sessionPayload = {
        email: user.email,
        name: user.name || 'Usuario',
        remember
      };

      saveSession(sessionPayload);

      if (remember) {
        if (storage) {
          storage.saveRememberedEmail(email);
        }
      } else if (storage) {
        storage.clearRememberedEmail();
      }

      window.location.href = DASHBOARD_PAGE;
    });
  }

  function initRegistrationPage() {
    const form = document.getElementById('register-form');
    const nameInput = document.getElementById('nombre');
    const lastNameInput = document.getElementById('apellidos');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const carreraInput = document.getElementById('carrera');
    const cicloInput = document.getElementById('ciclo');
    const termsInput = document.getElementById('terms');
    const togglePasswordButton = document.getElementById('toggle-password');
    const toggleConfirmButton = document.getElementById('toggle-confirm-password');

    if (!form) {
      return;
    }

    if (togglePasswordButton && passwordInput) {
      togglePasswordButton.addEventListener('click', () => togglePasswordVisibility(passwordInput, togglePasswordButton));
    }

    if (toggleConfirmButton && confirmPasswordInput) {
      toggleConfirmButton.addEventListener('click', () => togglePasswordVisibility(confirmPasswordInput, toggleConfirmButton));
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      clearFieldErrors(form);

      const name = nameInput?.value.trim() || '';
      const lastname = lastNameInput?.value.trim() || '';
      const email = emailInput?.value.trim() || '';
      const password = passwordInput?.value.trim() || '';
      const confirmPassword = confirmPasswordInput?.value.trim() || '';
      const carrera = carreraInput?.value || '';
      const ciclo = cicloInput?.value || '';
      const termsAccepted = termsInput?.checked || false;

      let hasError = false;

      if (!name) {
        setFieldError(nameInput, 'El nombre es obligatorio.');
        hasError = true;
      } else {
        setFieldSuccess(nameInput);
      }

      if (!lastname) {
        setFieldError(lastNameInput, 'Los apellidos son obligatorios.');
        hasError = true;
      } else {
        setFieldSuccess(lastNameInput);
      }

      if (!email) {
        setFieldError(emailInput, 'El correo electrónico es obligatorio.');
        hasError = true;
      } else if (!isValidEmail(email)) {
        setFieldError(emailInput, 'Ingresa un correo electrónico válido.');
        hasError = true;
      } else {
        setFieldSuccess(emailInput);
      }

      if (!password) {
        setFieldError(passwordInput, 'La contraseña es obligatoria.');
        hasError = true;
      } else if (!isStrongPassword(password)) {
        setFieldError(passwordInput, 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.');
        hasError = true;
      } else {
        setFieldSuccess(passwordInput);
      }

      if (!confirmPassword) {
        setFieldError(confirmPasswordInput, 'Confirma tu contraseña.');
        hasError = true;
      } else if (confirmPassword !== password) {
        setFieldError(confirmPasswordInput, 'Las contraseñas no coinciden.');
        hasError = true;
      } else {
        setFieldSuccess(confirmPasswordInput);
      }

      if (!carrera) {
        setFieldError(carreraInput, 'Selecciona una carrera.');
        hasError = true;
      } else {
        setFieldSuccess(carreraInput);
      }

      if (!ciclo) {
        setFieldError(cicloInput, 'Selecciona un ciclo académico.');
        hasError = true;
      } else {
        setFieldSuccess(cicloInput);
      }

      if (!termsAccepted) {
        setFieldError(termsInput, 'Debes aceptar los términos y condiciones.');
        hasError = true;
      } else {
        termsInput.classList.remove('is-invalid');
        termsInput.classList.add('is-valid');
        termsInput.setAttribute('aria-invalid', 'false');
      }

      if (hasError) {
        return;
      }

      const users = getStoredUsers();
      const emailExists = users.some((item) => item.email.toLowerCase() === email.toLowerCase());

      if (emailExists) {
        setFieldError(emailInput, 'Este correo ya está registrado.');
        return;
      }

      const newUser = {
        name,
        lastname,
        email: email.toLowerCase(),
        password,
        carrera,
        cicloAcademico: ciclo,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      saveUsers(users);

      window.location.href = LOGIN_PAGE;
    });
  }

  function initDashboardPage() {
    const logoutButton = document.getElementById('logout-button');
    const userName = document.getElementById('user-name');

    const session = getCurrentSession();

    if (!session) {
      window.location.href = LOGIN_PAGE;
      return;
    }

    if (userName) {
      userName.textContent = session.name || 'Usuario';
    }

    if (logoutButton) {
      logoutButton.addEventListener('click', (event) => {
        event.preventDefault();
        logout();
      });
    }
  }

  function logout() {
    clearSession();
    window.location.href = LOGIN_PAGE;
  }

  function redirectAuthenticatedUsers() {
    const session = getCurrentSession();
    if (session) {
      window.location.href = DASHBOARD_PAGE;
    }
  }

  function protectDashboard() {
    const session = getCurrentSession();
    if (!session) {
      window.location.href = LOGIN_PAGE;
    }
  }

  function init() {
    const currentPage = getCurrentPage();

    if (currentPage === LOGIN_PAGE) {
      initLoginPage();
      redirectAuthenticatedUsers();
    }

    if (currentPage === REGISTER_PAGE) {
      initRegistrationPage();
      if (getCurrentSession()) {
        window.location.href = DASHBOARD_PAGE;
      }
    }

    if (currentPage === DASHBOARD_PAGE || currentPage === STATISTICS_PAGE) {
      protectDashboard();
      initDashboardPage();
    }
  }

  init();
})();
