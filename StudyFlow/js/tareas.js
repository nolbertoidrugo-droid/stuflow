(() => {
  'use strict';

  const storage = window.StudyFlowStorage;
  const STORAGE_KEY = storage ? storage.keys.TASKS : 'studyflow-tasks';
  const COURSES_KEY = storage ? storage.keys.COURSES : 'studyflow-courses';
  const SESSION_KEY = storage ? storage.keys.SESSION : 'studyflow-session';
  const PROGRESS_KEY = storage ? storage.keys.PROGRESS : 'studyflow-progress';
  const TASKS_UPDATED_EVENT = 'studyflow:tasks-updated';
  const COURSES_UPDATED_EVENT = 'studyflow:courses-updated';

  const defaultCourses = [
    { id: 'course-1', title: 'Diseño de interfaces' },
    { id: 'course-2', title: 'Estructuras de datos' },
    { id: 'course-3', title: 'Comunicación escrita' }
  ];

  const sampleTasks = [
    {
      id: crypto.randomUUID(),
      title: 'Revisar prototipo de app',
      courseId: 'course-1',
      course: 'Diseño de interfaces',
      dueDate: '2026-07-10',
      priority: 'Alta',
      status: 'Pendiente',
      progress: 25,
      description: 'Validar la navegación del flujo principal y preparar feedback.'
    },
    {
      id: crypto.randomUUID(),
      title: 'Preparar práctica de listas enlazadas',
      courseId: 'course-2',
      course: 'Estructuras de datos',
      dueDate: '2026-07-12',
      priority: 'Media',
      status: 'En progreso',
      progress: 60,
      description: 'Resolver ejercicios y registrar los ejemplos clave.'
    },
    {
      id: crypto.randomUUID(),
      title: 'Escribir resumen de ensayo',
      courseId: 'course-3',
      course: 'Comunicación escrita',
      dueDate: '2026-07-14',
      priority: 'Baja',
      status: 'Completada',
      progress: 100,
      description: 'Entregar una versión final con revisión ortográfica.'
    }
  ];

  const dom = {
    userName: document.getElementById('user-name'),
    userAvatar: document.getElementById('user-avatar'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    logoutButton: document.getElementById('logout-button'),
    searchInput: document.getElementById('search-input'),
    statusFilter: document.getElementById('status-filter'),
    priorityFilter: document.getElementById('priority-filter'),
    courseFilter: document.getElementById('course-filter'),
    addTaskButton: document.getElementById('add-task-button'),
    tasksCards: document.getElementById('tasks-cards'),
    tasksTableBody: document.getElementById('tasks-table-body'),
    emptyState: document.getElementById('empty-state'),
    taskModal: document.getElementById('taskModal'),
    taskModalLabel: document.getElementById('taskModalLabel'),
    taskModalSubtitle: document.getElementById('task-modal-subtitle'),
    taskId: document.getElementById('task-id'),
    taskTitle: document.getElementById('task-title'),
    taskCourse: document.getElementById('task-course'),
    taskDueDate: document.getElementById('task-due-date'),
    taskPriority: document.getElementById('task-priority'),
    taskStatus: document.getElementById('task-status'),
    taskProgress: document.getElementById('task-progress'),
    taskProgressValue: document.getElementById('task-progress-value'),
    taskDescription: document.getElementById('task-description'),
    saveTaskButton: document.getElementById('save-task-button'),
    deleteModal: document.getElementById('deleteModal'),
    confirmDeleteButton: document.getElementById('confirm-delete-button'),
    metricTotal: document.getElementById('metric-total'),
    metricPending: document.getElementById('metric-pending'),
    metricProgress: document.getElementById('metric-progress'),
    metricCompleted: document.getElementById('metric-completed'),
    overallProgressLabel: document.getElementById('overall-progress-label'),
    overallProgressBar: document.getElementById('overall-progress-bar'),
    overviewSummary: document.getElementById('overview-summary')
  };

  let tasks = [];
  let courses = [];
  let taskToDelete = null;
  let activeModal = null;

  // ==========================
  // Utilidades
  // ==========================
  function getCurrentSession() {
    return storage ? storage.getSession() : null;
  }

  function getStoredCourses() {
    if (storage) {
      return storage.getCourses();
    }

    const stored = localStorage.getItem(COURSES_KEY);
    if (!stored) {
      localStorage.setItem(COURSES_KEY, JSON.stringify(defaultCourses));
      return [...defaultCourses];
    }

    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) && parsed.length ? parsed : [...defaultCourses];
    } catch (error) {
      localStorage.setItem(COURSES_KEY, JSON.stringify(defaultCourses));
      return [...defaultCourses];
    }
  }

  function getStoredTasks() {
    if (storage) {
      return storage.getTasks();
    }

    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleTasks));
      return [...sampleTasks];
    }

    try {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [...sampleTasks];
    } catch (error) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleTasks));
      return [...sampleTasks];
    }
  }

  function persistTasks(notify = true) {
    if (storage) {
      storage.saveTasks(tasks);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(getProgressSummary(tasks)));
    }

    if (notify) {
      window.dispatchEvent(new CustomEvent(TASKS_UPDATED_EVENT, { detail: { tasks } }));
      window.dispatchEvent(new CustomEvent(COURSES_UPDATED_EVENT, { detail: { tasks } }));
    }
  }

  function getShortName(name) {
    if (!name) {
      return 'S';
    }

    const parts = name.split(' ');
    if (parts.length <= 1) {
      return parts[0].slice(0, 1).toUpperCase();
    }

    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function formatDate(value) {
    if (!value) {
      return 'Sin fecha';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function getPriorityClass(priority) {
    switch (priority) {
      case 'Alta':
        return 'priority-alta';
      case 'Media':
        return 'priority-media';
      case 'Baja':
      default:
        return 'priority-baja';
    }
  }

  function getStatusClass(status) {
    switch (status) {
      case 'En progreso':
        return 'status-en-progreso';
      case 'Completada':
        return 'status-completada';
      case 'Pendiente':
      default:
        return 'status-pendiente';
    }
  }

  function getProgressSummary(items) {
    if (!items.length) {
      return { total: 0, completed: 0, progress: 0 };
    }

    const completed = items.filter((item) => item.status === 'Completada').length;
    const total = items.length;
    const percent = Math.round((completed / total) * 100);
    return { total, completed, progress: percent };
  }

  function normalizeTasksAgainstCourses() {
    let hasChanges = false;

    tasks = tasks.map((task) => {
      const existingCourse = courses.find((course) => course.id === task.courseId);
      if (!existingCourse) {
        const fallbackCourse = courses.find((course) => course.title === task.course);
        if (fallbackCourse) {
          hasChanges = true;
          return { ...task, courseId: fallbackCourse.id, course: fallbackCourse.title };
        }

        hasChanges = true;
        return { ...task, courseId: '', course: 'Sin curso' };
      }

      if (task.course !== existingCourse.title) {
        hasChanges = true;
      }

      return { ...task, courseId: existingCourse.id, course: existingCourse.title };
    });

    if (hasChanges) {
      persistTasks(false);
    }
  }

  function refreshCourseSelect() {
    const selectedCourseId = dom.taskCourse.value || '';
    dom.taskCourse.innerHTML = '<option value="">Selecciona un curso</option>';

    if (!courses.length) {
      const option = document.createElement('option');
      option.value = '';
      option.textContent = 'No hay cursos disponibles';
      option.disabled = true;
      dom.taskCourse.appendChild(option);
      dom.taskCourse.disabled = true;
      return;
    }

    dom.taskCourse.disabled = false;
    courses.forEach((course) => {
      const option = document.createElement('option');
      option.value = course.id;
      option.textContent = course.title;
      if (selectedCourseId === course.id) {
        option.selected = true;
      }
      dom.taskCourse.appendChild(option);
    });
  }

  function renderMetrics() {
    const pending = tasks.filter((task) => task.status === 'Pendiente').length;
    const inProgress = tasks.filter((task) => task.status === 'En progreso').length;
    const completed = tasks.filter((task) => task.status === 'Completada').length;
    const progressPercent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

    dom.metricTotal.textContent = tasks.length;
    dom.metricPending.textContent = pending;
    dom.metricProgress.textContent = inProgress;
    dom.metricCompleted.textContent = completed;
    dom.overallProgressLabel.textContent = `${progressPercent}%`;
    dom.overallProgressBar.style.width = `${progressPercent}%`;
    dom.overallProgressBar.setAttribute('aria-valuenow', String(progressPercent));
    dom.overviewSummary.textContent = tasks.length
      ? `${completed} completadas de ${tasks.length}`
      : 'Sin tareas';
  }

  function getFilteredTasks() {
    const searchValue = dom.searchInput.value.trim().toLowerCase();
    const statusValue = dom.statusFilter.value;
    const priorityValue = dom.priorityFilter.value;
    const courseValue = dom.courseFilter.value;

    return tasks.filter((task) => {
      const matchesSearch = !searchValue || [task.title, task.course, task.dueDate, task.description]
        .join(' ')
        .toLowerCase()
        .includes(searchValue);
      const matchesStatus = statusValue === 'all' || task.status === statusValue;
      const matchesPriority = priorityValue === 'all' || task.priority === priorityValue;
      const matchesCourse = courseValue === 'all' || task.course === courseValue;
      return matchesSearch && matchesStatus && matchesPriority && matchesCourse;
    });
  }

  function renderCards(tasksToRender) {
    dom.tasksCards.innerHTML = '';

    if (!tasksToRender.length) {
      dom.emptyState.classList.remove('d-none');
      dom.tasksTableBody.innerHTML = '';
      return;
    }

    dom.emptyState.classList.add('d-none');

    tasksToRender.forEach((task) => {
      const card = document.createElement('article');
      card.className = 'task-card';
      card.innerHTML = `
        <div class="task-card-header">
          <div>
            <p class="task-card-title">${task.title}</p>
            <div class="task-card-meta">
              <span><i class="bi bi-journal-bookmark me-1"></i>${task.course || 'Sin curso'}</span>
              <span><i class="bi bi-calendar3 me-1"></i>${formatDate(task.dueDate)}</span>
            </div>
          </div>
          <div class="task-badges">
            <span class="priority-badge ${getPriorityClass(task.priority)}">${task.priority}</span>
          </div>
        </div>
        <p class="task-card-description">${task.description || 'Sin descripción adicional.'}</p>
        <div class="task-badges">
          <span class="status-badge ${getStatusClass(task.status)}">${task.status}</span>
        </div>
        <div class="task-progress-track" aria-label="Progreso de la tarea">
          <span style="width: ${task.progress || 0}%"></span>
        </div>
        <div class="task-card-footer">
          <span class="text-muted small">${task.progress || 0}% completado</span>
          <div class="task-actions">
            <button class="btn btn-outline-secondary btn-sm" data-action="edit" data-id="${task.id}"><i class="bi bi-pencil"></i> Editar</button>
            <button class="btn btn-outline-danger btn-sm" data-action="delete" data-id="${task.id}"><i class="bi bi-trash"></i> Eliminar</button>
          </div>
        </div>`;

      dom.tasksCards.appendChild(card);
    });
  }

  function renderTable(tasksToRender) {
    dom.tasksTableBody.innerHTML = '';

    tasksToRender.forEach((task) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td data-label="Tarea">
          <div class="fw-semibold">${task.title}</div>
          <div class="small text-muted">${task.description || 'Sin descripción adicional.'}</div>
        </td>
        <td data-label="Curso">${task.course || 'Sin curso'}</td>
        <td data-label="Fecha">${formatDate(task.dueDate)}</td>
        <td data-label="Prioridad"><span class="priority-badge ${getPriorityClass(task.priority)}">${task.priority}</span></td>
        <td data-label="Estado"><span class="status-badge ${getStatusClass(task.status)}">${task.status}</span></td>
        <td data-label="Progreso">
          <div class="task-progress-track" aria-label="Progreso de la tarea">
            <span style="width: ${task.progress || 0}%"></span>
          </div>
          <small class="text-muted">${task.progress || 0}%</small>
        </td>
        <td data-label="Acciones">
          <div class="task-actions">
            <button class="btn btn-outline-secondary btn-sm" data-action="edit" data-id="${task.id}"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-outline-danger btn-sm" data-action="delete" data-id="${task.id}"><i class="bi bi-trash"></i></button>
          </div>
        </td>`;

      dom.tasksTableBody.appendChild(row);
    });
  }

  function render() {
    const filteredTasks = getFilteredTasks();
    renderMetrics();
    renderCards(filteredTasks);
    renderTable(filteredTasks);
  }

  function resetForm() {
    dom.taskId.value = '';
    dom.taskTitle.value = '';
    dom.taskCourse.value = '';
    dom.taskDueDate.value = '';
    dom.taskPriority.value = 'Media';
    dom.taskStatus.value = 'Pendiente';
    dom.taskProgress.value = '20';
    dom.taskProgressValue.textContent = '20%';
    dom.taskDescription.value = '';
    dom.taskModalLabel.textContent = 'Agregar tarea';
    dom.taskModalSubtitle.textContent = 'Registra una nueva entrega o actividad académica.';
  }

  function openModal() {
    resetForm();
    refreshCourseSelect();
    activeModal = new bootstrap.Modal(dom.taskModal);
    activeModal.show();
  }

  function editTask(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) {
      return;
    }

    dom.taskId.value = task.id;
    dom.taskTitle.value = task.title;
    dom.taskCourse.value = task.courseId || '';
    dom.taskDueDate.value = task.dueDate;
    dom.taskPriority.value = task.priority;
    dom.taskStatus.value = task.status;
    dom.taskProgress.value = String(task.progress || 0);
    dom.taskProgressValue.textContent = `${task.progress || 0}%`;
    dom.taskDescription.value = task.description || '';
    dom.taskModalLabel.textContent = 'Editar tarea';
    dom.taskModalSubtitle.textContent = 'Actualiza los datos y mantén tu planificación al día.';

    refreshCourseSelect();
    activeModal = new bootstrap.Modal(dom.taskModal);
    activeModal.show();
  }

  function deleteTask(taskId) {
    taskToDelete = taskId;
    activeModal = new bootstrap.Modal(dom.deleteModal);
    activeModal.show();
  }

  function handleSaveTask() {
    const id = dom.taskId.value;
    const title = dom.taskTitle.value.trim();
    const selectedCourseId = dom.taskCourse.value;
    const dueDate = dom.taskDueDate.value;
    const priority = dom.taskPriority.value;
    const status = dom.taskStatus.value;
    const progress = Number(dom.taskProgress.value);
    const description = dom.taskDescription.value.trim();

    if (!title || !selectedCourseId || !dueDate || !priority || !status) {
      if (!courses.length) {
        window.alert('Primero crea un curso desde el módulo Cursos para asociar la tarea.');
      }
      return;
    }

    const selectedCourse = courses.find((course) => course.id === selectedCourseId);
    if (!selectedCourse) {
      window.alert('El curso seleccionado ya no está disponible.');
      return;
    }

    const courseName = selectedCourse.title;

    if (id) {
      tasks = tasks.map((task) => (task.id === id ? {
        ...task,
        title,
        courseId: selectedCourseId,
        course: courseName,
        dueDate,
        priority,
        status,
        progress,
        description
      } : task));
    } else {
      tasks.unshift({
        id: crypto.randomUUID(),
        title,
        courseId: selectedCourseId,
        course: courseName,
        dueDate,
        priority,
        status,
        progress,
        description
      });
    }

    persistTasks();
    render();
    if (activeModal) {
      activeModal.hide();
    }
    resetForm();
  }

  function handleDeleteTask() {
    if (!taskToDelete) {
      return;
    }

    tasks = tasks.filter((task) => task.id !== taskToDelete);
    taskToDelete = null;
    persistTasks();
    render();
    if (activeModal) {
      activeModal.hide();
    }
  }

  function syncSidebarState() {
    if (window.innerWidth > 992) {
      document.body.classList.remove('sidebar-open');
      if (dom.sidebarToggle) {
        dom.sidebarToggle.setAttribute('aria-expanded', 'false');
      }
      if (dom.sidebarBackdrop) {
        dom.sidebarBackdrop.setAttribute('aria-hidden', 'true');
      }
    }
  }

  function attachEvents() {
    if (window.StudyFlowUI?.attachSidebarHandlers) {
      window.StudyFlowUI.attachSidebarHandlers();
    }

    dom.searchInput.addEventListener('input', render);
    dom.statusFilter.addEventListener('change', render);
    dom.priorityFilter.addEventListener('change', render);
    dom.courseFilter.addEventListener('change', render);
    dom.addTaskButton.addEventListener('click', openModal);
    dom.saveTaskButton.addEventListener('click', handleSaveTask);
    dom.confirmDeleteButton.addEventListener('click', handleDeleteTask);
    dom.taskProgress.addEventListener('input', () => {
      dom.taskProgressValue.textContent = `${dom.taskProgress.value}%`;
    });

    window.addEventListener('resize', syncSidebarState);
    syncSidebarState();

    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action]');
      if (!button) {
        return;
      }

      const action = button.getAttribute('data-action');
      const taskId = button.getAttribute('data-id');
      if (action === 'edit') {
        editTask(taskId);
      }
      if (action === 'delete') {
        deleteTask(taskId);
      }
    });
  }

  function populateCourseFilter() {
    dom.courseFilter.innerHTML = '<option value="all">Todos los cursos</option>';

    courses.forEach((course) => {
      const option = document.createElement('option');
      option.value = course.title;
      option.textContent = course.title;
      dom.courseFilter.appendChild(option);
    });
  }

  function syncFromStorage() {
    courses = getStoredCourses();
    tasks = getStoredTasks();
    normalizeTasksAgainstCourses();
    populateCourseFilter();
    refreshCourseSelect();
    render();
  }

  function syncUserIdentity() {
    const session = getCurrentSession();
    if (!session) {
      return;
    }

    dom.userName.textContent = session.name || 'Usuario';
    dom.userAvatar.textContent = getShortName(session.name || 'Usuario');
  }

  function initialize() {
    const session = getCurrentSession();
    if (!session) {
      window.location.href = 'login.html';
      return;
    }

    courses = getStoredCourses();
    tasks = getStoredTasks();
    normalizeTasksAgainstCourses();

    syncUserIdentity();

    populateCourseFilter();
    refreshCourseSelect();
    render();
    attachEvents();

    window.addEventListener('storage', (event) => {
      if (event.key === COURSES_KEY || event.key === STORAGE_KEY) {
        syncFromStorage();
      }
    });

    window.addEventListener(COURSES_UPDATED_EVENT, syncFromStorage);
    window.addEventListener(TASKS_UPDATED_EVENT, syncFromStorage);
    window.addEventListener('studyflow:session-updated', syncUserIdentity);
    window.addEventListener('studyflow:profile-updated', syncUserIdentity);
  }

  document.addEventListener('DOMContentLoaded', initialize);
})();