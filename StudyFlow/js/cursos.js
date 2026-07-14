(() => {
  'use strict';

  const storage = window.StudyFlowStorage;
  const SESSION_KEY = storage ? storage.keys.SESSION : 'studyflow-session';
  const COURSES_KEY = storage ? storage.keys.COURSES : 'studyflow-courses';

  const defaultCourses = [
    {
      id: 'course-1',
      title: 'Diseño de interfaces',
      instructor: 'Laura Méndez',
      status: 'En curso',
      progress: 78,
      description: 'Aprende a crear experiencias intuitivas y visualmente atractivas para usuarios.'
    },
    {
      id: 'course-2',
      title: 'Estructuras de datos',
      instructor: 'Carlos Rivera',
      status: 'En curso',
      progress: 42,
      description: 'Profundiza en listas, pilas, colas y árboles para resolver problemas académicos.'
    },
    {
      id: 'course-3',
      title: 'Comunicación escrita',
      instructor: 'María Gómez',
      status: 'Avanzado',
      progress: 94,
      description: 'Mejora tu redacción y aprende a presentar ideas claras y profesionales.'
    }
  ];

  const dom = {
    addCourseButton: document.getElementById('add-course-button'),
    searchInput: document.getElementById('search-input'),
    statusFilter: document.getElementById('status-filter'),
    coursesContainer: document.getElementById('courses-container'),
    emptyState: document.getElementById('empty-state'),
    metricTotal: document.getElementById('metric-total'),
    metricActive: document.getElementById('metric-active'),
    metricCompleted: document.getElementById('metric-completed'),
    metricAverage: document.getElementById('metric-average'),
    coursesSummary: document.getElementById('courses-summary'),
    courseModalEl: document.getElementById('courseModal'),
    courseModalLabel: document.getElementById('courseModalLabel'),
    courseModalSubtitle: document.getElementById('course-modal-subtitle'),
    courseForm: document.getElementById('course-form'),
    courseIdInput: document.getElementById('course-id'),
    courseTitleInput: document.getElementById('course-title'),
    courseInstructorInput: document.getElementById('course-instructor'),
    courseStatusInput: document.getElementById('course-status'),
    courseProgressInput: document.getElementById('course-progress'),
    courseDescriptionInput: document.getElementById('course-description'),
    saveCourseButton: document.getElementById('save-course-button'),
    confirmDeleteModalEl: document.getElementById('confirmDeleteModal'),
    confirmDeleteButton: document.getElementById('confirm-delete-button'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    userName: document.getElementById('user-name'),
    userAvatar: document.getElementById('user-avatar')
  };

  let courses = [];
  let courseModal = null;
  let confirmDeleteModal = null;
  let courseToDelete = null;

  function getCurrentSession() {
    return storage ? storage.getSession() : null;
  }

  function redirectToLogin() {
    window.location.href = 'login.html';
  }

  function initAuthentication() {
    const session = getCurrentSession();
    if (!session) {
      redirectToLogin();
      return;
    }

    const shortName = session.name
      ? session.name
          .split(' ')
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0].toUpperCase())
          .join('')
      : 'S';

    if (dom.userName) {
      dom.userName.textContent = session.name || 'Usuario';
    }

    if (dom.userAvatar) {
      dom.userAvatar.textContent = shortName;
    }
  }

  function bindUserIdentityEvents() {
    window.addEventListener('studyflow:session-updated', initAuthentication);
    window.addEventListener('studyflow:profile-updated', initAuthentication);
  }

  function getStoredCourses() {
    if (storage) {
      return storage.getCourses();
    }

    try {
      const stored = localStorage.getItem(COURSES_KEY);
      if (!stored) {
        localStorage.setItem(COURSES_KEY, JSON.stringify(defaultCourses));
        return [...defaultCourses];
      }

      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        localStorage.setItem(COURSES_KEY, JSON.stringify(defaultCourses));
        return [...defaultCourses];
      }

      return parsed;
    } catch (error) {
      localStorage.setItem(COURSES_KEY, JSON.stringify(defaultCourses));
      return [...defaultCourses];
    }
  }

  function saveCourses(coursesToSave) {
    if (storage) {
      storage.saveCourses(coursesToSave);
      return;
    }

    localStorage.setItem(COURSES_KEY, JSON.stringify(coursesToSave));
  }

  function notifyCoursesUpdated() {
    window.dispatchEvent(new Event('studyflow:courses-updated'));
  }

  function normalizeSearchTerm(term) {
    return term.trim().toLowerCase();
  }

  function getFilteredCourses() {
    const searchTerm = normalizeSearchTerm(dom.searchInput.value || '');
    const selectedStatus = dom.statusFilter.value;

    return courses.filter((course) => {
      const matchesStatus = selectedStatus === 'all' || course.status === selectedStatus;
      const matchesSearch =
        !searchTerm ||
        course.title.toLowerCase().includes(searchTerm) ||
        course.instructor.toLowerCase().includes(searchTerm) ||
        (course.description || '').toLowerCase().includes(searchTerm);

      return matchesStatus && matchesSearch;
    });
  }

  function getStatusClass(status) {
    return `status-${status.toLowerCase().replace(/\s+/g, '-')}`;
  }

  function formatProgress(value) {
    return `${Math.min(100, Math.max(0, Number(value) || 0))}%`;
  }

  function renderCourses() {
    const filteredCourses = getFilteredCourses();

    dom.coursesContainer.innerHTML = '';

    if (!filteredCourses.length) {
      dom.emptyState.classList.remove('d-none');
      dom.coursesContainer.classList.add('d-none');
      updateSummaryText();
      return;
    }

    dom.emptyState.classList.add('d-none');
    dom.coursesContainer.classList.remove('d-none');

    filteredCourses.forEach((course) => {
      const progressValue = Math.min(100, Math.max(0, Number(course.progress || 0)));
      const card = document.createElement('article');
      card.className = 'course-card';

      const header = document.createElement('div');
      header.className = 'course-card-header';

      const titleWrapper = document.createElement('div');
      const title = document.createElement('p');
      title.className = 'course-card-title mb-1';
      title.textContent = course.title;
      const badge = document.createElement('span');
      badge.className = `badge status-badge ${getStatusClass(course.status)}`;
      badge.textContent = course.status;
      titleWrapper.append(title, badge);

      const actions = document.createElement('div');
      actions.className = 'course-actions-group';

      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'btn btn-outline-secondary btn-sm edit-course-button';
      editButton.dataset.courseId = course.id;
      editButton.innerHTML = '<i class="bi bi-pencil"></i> Editar';

      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'btn btn-outline-danger btn-sm delete-course-button';
      deleteButton.dataset.courseId = course.id;
      deleteButton.innerHTML = '<i class="bi bi-trash"></i> Eliminar';

      actions.append(editButton, deleteButton);
      header.append(titleWrapper, actions);

      const meta = document.createElement('div');
      meta.className = 'course-meta';
      const instructor = document.createElement('span');
      instructor.innerHTML = `<strong>Docente:</strong> ${course.instructor}`;
      const progress = document.createElement('span');
      progress.innerHTML = `<strong>Progreso:</strong> ${formatProgress(progressValue)}`;
      meta.append(instructor, progress);

      const progressBar = document.createElement('div');
      progressBar.className = 'course-progress-bar';
      progressBar.setAttribute('aria-label', `Progreso del curso ${course.title}`);
      const progressFill = document.createElement('span');
      progressFill.style.width = `${formatProgress(progressValue)}`;
      progressBar.appendChild(progressFill);

      const description = document.createElement('p');
      description.className = 'text-muted small mb-2';
      description.textContent = course.description || 'Sin descripción disponible.';

      const footer = document.createElement('div');
      footer.className = 'course-footer';
      const courseId = document.createElement('small');
      courseId.className = 'text-muted';
      courseId.textContent = `ID del curso: ${course.id}`;
      const progressText = document.createElement('span');
      progressText.className = 'text-progress';
      progressText.textContent = `${formatProgress(progressValue)} completado`;
      footer.append(courseId, progressText);

      card.append(header, meta, progressBar, description, footer);
      dom.coursesContainer.appendChild(card);
    });

    attachCourseCardActions();
    updateSummaryText(filteredCourses.length);
  }

  function updateSummaryText(displayedCount) {
    const total = courses.length;
    const filteredText = typeof displayedCount === 'number' ? ` de ${total}` : '';
    const count = typeof displayedCount === 'number' ? displayedCount : total;
    dom.coursesSummary.textContent = `${count}${filteredText} cursos disponibles`;
  }

  function updateMetrics() {
    const total = courses.length;
    const active = courses.filter((course) => course.status === 'En curso').length;
    const completed = courses.filter((course) => course.status === 'Avanzado' || course.status === 'Finalizado').length;
    const average = total ? Math.round(courses.reduce((sum, course) => sum + Number(course.progress || 0), 0) / total) : 0;

    dom.metricTotal.textContent = total;
    dom.metricActive.textContent = active;
    dom.metricCompleted.textContent = completed;
    dom.metricAverage.textContent = `${average}%`;
  }

  function openCourseModal(course = null) {
    if (!dom.courseModalEl) {
      return;
    }

    if (course) {
      dom.courseModalLabel.textContent = 'Editar curso';
      dom.courseModalSubtitle.textContent = 'Actualiza la información de tu curso.';
      dom.courseIdInput.value = course.id;
      dom.courseTitleInput.value = course.title;
      dom.courseInstructorInput.value = course.instructor;
      dom.courseStatusInput.value = course.status;
      dom.courseProgressInput.value = course.progress;
      dom.courseDescriptionInput.value = course.description || '';
    } else {
      dom.courseModalLabel.textContent = 'Agregar curso';
      dom.courseModalSubtitle.textContent = 'Registra un nuevo curso y comienza a seguir tu progreso.';
      dom.courseForm.reset();
      dom.courseIdInput.value = '';
      dom.courseProgressInput.value = 0;
    }

    courseModal.show();
  }

  function attachCourseCardActions() {
    const editButtons = Array.from(document.querySelectorAll('.edit-course-button'));
    const deleteButtons = Array.from(document.querySelectorAll('.delete-course-button'));

    editButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const courseId = button.dataset.courseId;
        const course = courses.find((item) => item.id === courseId);
        if (course) {
          openCourseModal(course);
        }
      });
    });

    deleteButtons.forEach((button) => {
      button.addEventListener('click', () => {
        courseToDelete = button.dataset.courseId;
        confirmDeleteModal.show();
      });
    });
  }

  function buildCourseFromForm() {
    const title = dom.courseTitleInput.value.trim();
    const instructor = dom.courseInstructorInput.value.trim();
    const status = dom.courseStatusInput.value;
    const progress = Number(dom.courseProgressInput.value || 0);
    const description = dom.courseDescriptionInput.value.trim();
    const id = dom.courseIdInput.value;

    return {
      id: id || `course-${Date.now()}`,
      title,
      instructor,
      status,
      progress: Math.min(100, Math.max(0, progress)),
      description
    };
  }

  function validateCourse(course) {
    if (!course.title) {
      return 'El nombre del curso es obligatorio.';
    }

    if (!course.instructor) {
      return 'El nombre del docente es obligatorio.';
    }

    if (!course.status) {
      return 'Selecciona un estado para el curso.';
    }

    if (Number.isNaN(course.progress) || course.progress < 0 || course.progress > 100) {
      return 'El progreso debe estar entre 0 y 100%.';
    }

    return '';
  }

  function saveCourse() {
    const newCourse = buildCourseFromForm();
    const validationMessage = validateCourse(newCourse);

    if (validationMessage) {
      window.alert(validationMessage);
      return;
    }

    const existingIndex = courses.findIndex((course) => course.id === newCourse.id);
    if (existingIndex >= 0) {
      courses[existingIndex] = newCourse;
    } else {
      courses.unshift(newCourse);
    }

    saveCourses(courses);
    renderCourses();
    updateMetrics();
    notifyCoursesUpdated();
    courseModal.hide();
  }

  function deleteCourse() {
    if (!courseToDelete) {
      return;
    }

    const taskStorageKey = storage ? storage.keys.TASKS : 'studyflow-tasks';
    const storedTasks = localStorage.getItem(taskStorageKey);
    if (storedTasks) {
      const tasks = JSON.parse(storedTasks);
      const updatedTasks = tasks
        .filter((task) => task.courseId !== courseToDelete)
        .map((task) => (task.courseId === courseToDelete ? { ...task, courseId: '', course: 'Sin curso' } : task));
      localStorage.setItem(taskStorageKey, JSON.stringify(updatedTasks));
      window.dispatchEvent(new Event('studyflow:tasks-updated'));
    }

    courses = courses.filter((course) => course.id !== courseToDelete);
    saveCourses(courses);
    renderCourses();
    updateMetrics();
    notifyCoursesUpdated();
    confirmDeleteModal.hide();
    courseToDelete = null;
  }

  function setupEventHandlers() {
    if (dom.addCourseButton) {
      dom.addCourseButton.addEventListener('click', () => openCourseModal());
    }

    if (dom.saveCourseButton) {
      dom.saveCourseButton.addEventListener('click', saveCourse);
    }

    if (dom.searchInput) {
      dom.searchInput.addEventListener('input', renderCourses);
    }

    if (dom.statusFilter) {
      dom.statusFilter.addEventListener('change', renderCourses);
    }

    if (dom.confirmDeleteButton) {
      dom.confirmDeleteButton.addEventListener('click', deleteCourse);
    }

    if (dom.courseForm) {
      dom.courseForm.addEventListener('submit', (event) => {
        event.preventDefault();
        saveCourse();
      });
    }

    if (window.StudyFlowUI?.attachSidebarHandlers) {
      window.StudyFlowUI.attachSidebarHandlers();
    }
  }

  function initializeModals() {
    if (dom.courseModalEl) {
      courseModal = new bootstrap.Modal(dom.courseModalEl, {
        backdrop: 'static',
        keyboard: false
      });
    }

    if (dom.confirmDeleteModalEl) {
      confirmDeleteModal = new bootstrap.Modal(dom.confirmDeleteModalEl, {
        backdrop: 'static',
        keyboard: false
      });
    }
  }

  function initialize() {
    initAuthentication();
    bindUserIdentityEvents();
    initializeModals();
    setupEventHandlers();
    window.addEventListener('storage', (event) => {
      if (event.key === COURSES_KEY) {
        courses = getStoredCourses();
        renderCourses();
        updateMetrics();
      }
    });
    courses = getStoredCourses();
    renderCourses();
    updateMetrics();
  }

  document.addEventListener('DOMContentLoaded', initialize);
})();
