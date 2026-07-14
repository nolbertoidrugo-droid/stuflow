(() => {
  'use strict';

  const storage = window.StudyFlowStorage;
  const SESSION_KEY = storage ? storage.keys.SESSION : 'studyflow-session';
  const AUTH_KEY = storage ? storage.keys.AUTH : 'studyflow-auth';

  const dom = {
    userName: document.getElementById('user-name'),
    userAvatar: document.getElementById('user-avatar'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    logoutButton: document.getElementById('logout-button'),
    profileTitle: document.getElementById('profile-title'),
    profileSubtitle: document.getElementById('profile-subtitle'),
    profileAvatar: document.getElementById('profile-avatar'),
    profileAvatarImage: document.getElementById('profile-avatar-image'),
    profileAvatarInitials: document.getElementById('profile-avatar-initials'),
    profileName: document.getElementById('profile-name'),
    profileEmail: document.getElementById('profile-email'),
    profileProgram: document.getElementById('profile-program'),
    profileCycle: document.getElementById('profile-cycle'),
    profileMemberSince: document.getElementById('profile-member-since'),
    profileStatus: document.getElementById('profile-status'),
    statsTasks: document.getElementById('stats-tasks'),
    statsCourses: document.getElementById('stats-courses'),
    statsEvents: document.getElementById('stats-events'),
    statsProgress: document.getElementById('stats-progress'),
    form: document.getElementById('profile-form'),
    nameInput: document.getElementById('profile-name-input'),
    emailInput: document.getElementById('profile-email-input'),
    carreraInput: document.getElementById('profile-carrera-input'),
    cicloInput: document.getElementById('profile-ciclo-input'),
    photoInput: document.getElementById('profile-photo-input'),
    saveButton: document.getElementById('save-profile-button'),
    cancelButton: document.getElementById('cancel-profile-button'),
    editButton: document.getElementById('edit-profile-button'),
    statusMessage: document.getElementById('profile-status-message'),
    modalEl: document.getElementById('photoModal'),
    modalMessage: document.getElementById('photo-modal-message'),
    confirmPhotoButton: document.getElementById('confirm-photo-button'),
    photoUrlInput: document.getElementById('photo-url-input')
  };

  let currentUser = null;
  let modalInstance = null;
  let activePhotoUrl = '';

  function getCurrentSession() {
    return storage ? storage.getSession() : null;
  }

  function getStoredUsers() {
    return storage ? storage.getUsers() : [];
  }

  function getShortName(name) {
    if (!name) return 'S';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  function getInitials(name) {
    return getShortName(name);
  }

  function formatDate(value) {
    if (!value) return 'Sin fecha';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  const validation = window.StudyFlowValidation;

  function isValidEmail(email) {
    return validation ? validation.isValidEmail(email) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function getUserFromStorage() {
    const session = getCurrentSession();
    if (!session) return null;
    const users = getStoredUsers();
    return users.find((user) => user.email?.toLowerCase() === session.email?.toLowerCase()) || null;
  }

  function updateAvatarVisuals(displayName) {
    const initials = getInitials(displayName);
    if (dom.profileAvatarInitials) {
      dom.profileAvatarInitials.textContent = initials;
    }
    if (dom.userAvatar) {
      dom.userAvatar.textContent = initials;
    }
    if (dom.profileAvatarImage) {
      if (activePhotoUrl) {
        dom.profileAvatarImage.src = activePhotoUrl;
        dom.profileAvatarImage.alt = `Foto de perfil de ${displayName}`;
        dom.profileAvatarImage.classList.remove('d-none');
      } else {
        dom.profileAvatarImage.classList.add('d-none');
        dom.profileAvatarImage.removeAttribute('src');
      }
    }
  }

  function renderProfile() {
    if (!currentUser) return;

    const displayName = `${currentUser.name || ''} ${currentUser.lastname || ''}`.trim() || 'Usuario';
    const displayEmail = currentUser.email || 'Correo no registrado';
    const displayProgram = currentUser.carrera || 'Programa no especificado';
    const displayCycle = currentUser.cicloAcademico || 'Ciclo no especificado';
    const createdAt = currentUser.createdAt || new Date().toISOString();

    dom.profileTitle.textContent = `Hola, ${displayName}`;
    dom.profileSubtitle.textContent = 'Gestiona tus datos personales y mantén tu información siempre actualizada.';
    dom.profileName.textContent = displayName;
    dom.profileEmail.textContent = displayEmail;
    dom.profileProgram.textContent = displayProgram;
    dom.profileCycle.textContent = displayCycle;
    dom.profileMemberSince.textContent = formatDate(createdAt);
    dom.profileStatus.textContent = 'Cuenta activa';

    dom.userName.textContent = displayName;

    dom.nameInput.value = currentUser.name || '';
    dom.emailInput.value = currentUser.email || '';
    dom.carreraInput.value = currentUser.carrera || '';
    dom.cicloInput.value = currentUser.cicloAcademico || '';

    activePhotoUrl = currentUser.photoUrl || '';
    updateAvatarVisuals(displayName);

    const tasks = JSON.parse(localStorage.getItem('studyflow-tasks') || '[]');
    const courses = JSON.parse(localStorage.getItem('studyflow-courses') || '[]');
    const events = JSON.parse(localStorage.getItem('studyflow-events') || '[]');

    dom.statsTasks.textContent = tasks.length;
    dom.statsCourses.textContent = courses.length;
    dom.statsEvents.textContent = events.length;

    const average = courses.length
      ? Math.round(courses.reduce((sum, course) => sum + Number(course.progress || 0), 0) / courses.length)
      : 0;
    dom.statsProgress.textContent = `${average}%`;
  }

  function restoreFormState() {
    if (!currentUser) return;
    dom.nameInput.value = currentUser.name || '';
    dom.emailInput.value = currentUser.email || '';
    dom.carreraInput.value = currentUser.carrera || '';
    dom.cicloInput.value = currentUser.cicloAcademico || '';
    dom.photoUrlInput.value = currentUser.photoUrl || '';
    activePhotoUrl = currentUser.photoUrl || '';
    const displayName = `${currentUser.name || ''} ${currentUser.lastname || ''}`.trim() || 'Usuario';
    updateAvatarVisuals(displayName);
  }

  function clearValidation() {
    [dom.nameInput, dom.emailInput, dom.carreraInput, dom.cicloInput].forEach((input) => {
      input.classList.remove('is-invalid', 'is-valid');
      const feedback = input.parentElement?.querySelector('.invalid-feedback');
      if (feedback) feedback.textContent = '';
    });
  }

  function setFieldError(input, message) {
    input.classList.remove('is-valid');
    input.classList.add('is-invalid');
    const feedback = input.parentElement?.querySelector('.invalid-feedback');
    if (feedback) feedback.textContent = message;
  }

  function setFieldSuccess(input) {
    input.classList.remove('is-invalid');
    input.classList.add('is-valid');
    const feedback = input.parentElement?.querySelector('.invalid-feedback');
    if (feedback) feedback.textContent = '';
  }

  function validateForm() {
    clearValidation();
    let isValid = true;

    if (!dom.nameInput.value.trim()) {
      setFieldError(dom.nameInput, 'El nombre es obligatorio.');
      isValid = false;
    } else {
      setFieldSuccess(dom.nameInput);
    }

    if (!dom.emailInput.value.trim()) {
      setFieldError(dom.emailInput, 'El correo es obligatorio.');
      isValid = false;
    } else if (!isValidEmail(dom.emailInput.value.trim())) {
      setFieldError(dom.emailInput, 'Ingresa un correo válido.');
      isValid = false;
    } else {
      setFieldSuccess(dom.emailInput);
    }

    if (!dom.carreraInput.value.trim()) {
      setFieldError(dom.carreraInput, 'La carrera o programa es obligatorio.');
      isValid = false;
    } else {
      setFieldSuccess(dom.carreraInput);
    }

    if (!dom.cicloInput.value.trim()) {
      setFieldError(dom.cicloInput, 'El ciclo académico es obligatorio.');
      isValid = false;
    } else {
      setFieldSuccess(dom.cicloInput);
    }

    return isValid;
  }

  function setStatus(message, type = 'info') {
    const className = type === 'success'
      ? 'alert alert-success mt-3'
      : type === 'secondary'
        ? 'alert alert-secondary mt-3'
        : 'alert alert-info mt-3';
    dom.statusMessage.textContent = message;
    dom.statusMessage.className = className;
  }

  function persistUser(options = {}) {
    const users = getStoredUsers();
    const originalEmail = currentUser?.email?.toLowerCase() || '';
    const userIndex = users.findIndex((user) => user.email?.toLowerCase() === originalEmail);

    const updatedUser = {
      ...currentUser,
      name: dom.nameInput.value.trim(),
      lastname: currentUser?.lastname || '',
      email: dom.emailInput.value.trim().toLowerCase(),
      carrera: dom.carreraInput.value.trim(),
      cicloAcademico: dom.cicloInput.value.trim(),
      photoUrl: activePhotoUrl || currentUser?.photoUrl || ''
    };

    if (userIndex >= 0) {
      users[userIndex] = updatedUser;
    } else {
      users.push(updatedUser);
    }

    if (storage) {
      storage.saveUsers(users);
      storage.saveSession({
        email: updatedUser.email,
        name: updatedUser.name,
        remember: getCurrentSession()?.remember || false
      });
    } else {
      localStorage.setItem(AUTH_KEY, JSON.stringify(users));
      localStorage.setItem(SESSION_KEY, JSON.stringify({ email: updatedUser.email, name: updatedUser.name }));
    }

    currentUser = updatedUser;
    renderProfile();
    setStatus(
      options.photoOnly ? 'Foto de perfil actualizada correctamente.' : 'Información actualizada correctamente.',
      'success'
    );
  }

  function handleSave(event) {
    event.preventDefault();
    if (!validateForm()) return;
    persistUser();
  }

  function handleCancel() {
    restoreFormState();
    clearValidation();
    setStatus('Cambios descartados.', 'secondary');
  }

  function attachEvents() {
    if (window.StudyFlowUI?.attachSidebarHandlers) {
      window.StudyFlowUI.attachSidebarHandlers();
    }

    dom.form?.addEventListener('submit', handleSave);
    dom.saveButton?.addEventListener('click', handleSave);
    dom.cancelButton?.addEventListener('click', handleCancel);
    dom.editButton?.addEventListener('click', () => {
      dom.nameInput.focus();
      setStatus('Edita los campos que necesites y guarda los cambios.');
    });

    dom.photoInput?.addEventListener('click', () => {
      dom.photoUrlInput.value = activePhotoUrl;
      dom.modalMessage.textContent = 'Ingresa una URL válida para cambiar la foto de perfil.';
      modalInstance?.show();
    });

    dom.confirmPhotoButton?.addEventListener('click', () => {
      const url = dom.photoUrlInput.value.trim();
      const validUrl = /^(https?:\/\/|data:image\/)/i.test(url);
      if (!validUrl && url) {
        dom.modalMessage.textContent = 'Ingresa una URL válida o deja el campo vacío para usar el avatar por defecto.';
        return;
      }
      activePhotoUrl = url;
      if (currentUser) {
        persistUser({ photoOnly: true });
      }
      updateAvatarVisuals(`${currentUser?.name || ''} ${currentUser?.lastname || ''}`.trim() || 'Usuario');
      dom.modalMessage.textContent = 'Foto actualizada correctamente.';
      modalInstance?.hide();
    });
  }

  function initialize() {
    const session = getCurrentSession();
    if (!session) {
      window.location.href = 'login.html';
      return;
    }

    currentUser = getUserFromStorage();
    if (!currentUser) {
      currentUser = {
        name: session.name || 'Usuario',
        lastname: '',
        email: session.email || '',
        carrera: 'No especificado',
        cicloAcademico: 'No especificado',
        createdAt: new Date().toISOString(),
        photoUrl: ''
      };
    }

    modalInstance = new bootstrap.Modal(dom.modalEl);
    attachEvents();
    renderProfile();
  }

  document.addEventListener('DOMContentLoaded', initialize);
})();
