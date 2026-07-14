(() => {
  'use strict';

  const storage = window.StudyFlowStorage;
  const SESSION_KEY = storage ? storage.keys.SESSION : 'studyflow-session';
  const COURSES_KEY = storage ? storage.keys.COURSES : 'studyflow-courses';
  const TASKS_KEY = storage ? storage.keys.TASKS : 'studyflow-tasks';
  const EVENTS_KEY = storage ? storage.keys.EVENTS : 'studyflow-events';

  const sampleCourses = [
    {
      id: 'course-1',
      title: 'Diseño de interfaces',
      instructor: 'Laura Méndez',
      progress: 78,
      status: 'En curso'
    },
    {
      id: 'course-2',
      title: 'Estructuras de datos',
      instructor: 'Carlos Rivera',
      progress: 42,
      status: 'En curso'
    },
    {
      id: 'course-3',
      title: 'Comunicación escrita',
      instructor: 'María Gómez',
      progress: 94,
      status: 'Avanzado'
    }
  ];

  const sampleTasks = [
    {
      id: 'task-1',
      title: 'Revisar prototipo de app',
      course: 'Diseño de interfaces',
      due: '2026-07-10',
      priority: 'Alta',
      status: 'pending'
    },
    {
      id: 'task-2',
      title: 'Preparar práctica de listas enlazadas',
      course: 'Estructuras de datos',
      due: '2026-07-12',
      priority: 'Media',
      status: 'pending'
    },
    {
      id: 'task-3',
      title: 'Escribir resumen de ensayo',
      course: 'Comunicación escrita',
      due: '2026-07-14',
      priority: 'Baja',
      status: 'pending'
    }
  ];

  const sampleEvents = [
    {
      id: 'event-1',
      title: 'Examen parcial de Álgebra',
      date: '2026-07-11T09:00',
      type: 'Examen'
    },
    {
      id: 'event-2',
      title: 'Reunión de tutoría',
      date: '2026-07-13T16:00',
      type: 'Tutoría'
    },
    {
      id: 'event-3',
      title: 'Entrega de proyecto final',
      date: '2026-07-16T23:59',
      type: 'Entrega'
    }
  ];

  const dom = {
    welcomeUser: document.getElementById('welcome-user'),
    welcomeSummary: document.getElementById('welcome-summary'),
    userName: document.getElementById('user-name'),
    userAvatar: document.getElementById('user-avatar'),
    tasksMetric: document.getElementById('metrics-tasks'),
    coursesMetric: document.getElementById('metrics-courses'),
    deadlineMetric: document.getElementById('metrics-deadline'),
    progressMetric: document.getElementById('metrics-progress'),
    coursesList: document.getElementById('courses-list'),
    tasksList: document.getElementById('tasks-list'),
    eventsList: document.getElementById('events-list'),
    calendarGrid: document.getElementById('calendar-grid'),
    progressPercent: document.getElementById('progress-percent'),
    progressBar: document.getElementById('main-progress-bar'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    logoutButton: document.getElementById('logout-button')
  };

  function getCurrentSession() {
    return storage ? storage.getSession() : null;
  }

  function syncUserIdentity() {
    const session = getCurrentSession();
    if (!session) {
      return;
    }

    const displayName = session.name || 'Usuario';
    if (dom.welcomeUser) {
      dom.welcomeUser.textContent = `Hola, ${displayName}`;
    }
    if (dom.userName) {
      dom.userName.textContent = displayName;
    }
    if (dom.userAvatar) {
      dom.userAvatar.textContent = getShortName(displayName);
    }
  }

  function redirectToLogin() {
    window.location.href = 'login.html';
  }

  function getOrCreateSampleData(key, sample) {
    if (key === COURSES_KEY && storage) {
      return storage.getCourses();
    }

    if (key === TASKS_KEY && storage) {
      return storage.getTasks();
    }

    if (key === EVENTS_KEY && storage) {
      return storage.getEvents();
    }

    const saved = localStorage.getItem(key);
    if (!saved) {
      localStorage.setItem(key, JSON.stringify(sample));
      return sample;
    }

    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : sample;
    } catch (error) {
      localStorage.setItem(key, JSON.stringify(sample));
      return sample;
    }
  }

  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short'
    });
  }

  function getShortName(name) {
    if (!name) {
      return 'S';
    }

    const parts = name.split(' ');
    if (parts.length === 1) {
      return parts[0].slice(0, 1).toUpperCase();
    }

    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function getTaskDate(task) {
    return task.dueDate || task.due || '';
  }

  function getTaskStatus(task) {
    const status = task.status || '';
    if (status === 'Completada' || status === 'done') {
      return 'Completada';
    }
    if (status === 'En progreso' || status === 'in-progress') {
      return 'En progreso';
    }
    return 'Pendiente';
  }

  function renderMetrics(courses, tasks) {
    const pendingTasks = tasks.filter((task) => getTaskStatus(task) !== 'Completada');
    const nextDeadline = pendingTasks
      .slice()
      .sort((a, b) => new Date(getTaskDate(a)) - new Date(getTaskDate(b)))[0];
    const latestProgress = courses.length
      ? Math.round(courses.reduce((sum, item) => sum + Number(item.progress || 0), 0) / courses.length)
      : 0;

    dom.tasksMetric.textContent = pendingTasks.length;
    dom.coursesMetric.textContent = courses.length;
    dom.deadlineMetric.textContent = nextDeadline ? formatDate(getTaskDate(nextDeadline)) : 'Sin entregas';
    dom.progressMetric.textContent = `${latestProgress}%`;
    dom.progressPercent.textContent = `${latestProgress}%`;
    dom.progressBar.style.width = `${latestProgress}%`;
    dom.progressBar.setAttribute('aria-valuenow', String(latestProgress));
    dom.welcomeSummary.textContent = pendingTasks.length
      ? `${pendingTasks.length} tareas por revisar hoy`
      : 'Sin tareas urgentes';
  }

  function renderCourses(courses) {
    dom.coursesList.innerHTML = '';

    courses.forEach((course) => {
      const courseItem = document.createElement('div');
      courseItem.className = 'course-item';

      const courseTitle = document.createElement('p');
      courseTitle.className = 'course-card-title mb-1';
      courseTitle.textContent = course.title;

      const statusBadge = document.createElement('span');
      statusBadge.className = 'course-status-pill';
      statusBadge.textContent = course.status || 'En curso';

      const progressWrapper = document.createElement('div');
      progressWrapper.className = 'course-progress mb-2';
      const progressBar = document.createElement('span');
      progressBar.style.width = `${Number(course.progress || 0)}%`;
      progressWrapper.appendChild(progressBar);

      const courseMeta = document.createElement('div');
      courseMeta.className = 'course-meta';
      const instructor = document.createElement('span');
      instructor.textContent = course.instructor || 'Docente sin asignar';
      const progressText = document.createElement('span');
      progressText.textContent = `${Number(course.progress || 0)}% completado`;
      courseMeta.append(instructor, progressText);

      const wrapper = document.createElement('div');
      wrapper.append(courseTitle, statusBadge, progressWrapper, courseMeta);
      courseItem.appendChild(wrapper);
      dom.coursesList.appendChild(courseItem);
    });
  }

  function renderTasks(tasks) {
    const sorted = tasks.slice().sort((a, b) => new Date(getTaskDate(a)) - new Date(getTaskDate(b)));
    dom.tasksList.innerHTML = '';

    sorted.forEach((task) => {
      const taskItem = document.createElement('article');
      taskItem.className = 'task-item';

      const content = document.createElement('div');
      content.className = 'task-item-content';

      const taskTitle = document.createElement('p');
      taskTitle.className = 'task-card-title mb-1';
      taskTitle.textContent = task.title;

      const taskMeta = document.createElement('div');
      taskMeta.className = 'task-meta';
      const courseLabel = document.createElement('span');
      courseLabel.textContent = task.course || 'Sin curso';
      const dueDate = document.createElement('span');
      dueDate.textContent = formatDate(getTaskDate(task));
      taskMeta.append(courseLabel, dueDate);

      content.append(taskTitle, taskMeta);

      const label = document.createElement('span');
      label.className = 'task-label';
      label.textContent = task.priority || getTaskStatus(task);

      taskItem.append(content, label);
      dom.tasksList.appendChild(taskItem);
    });
  }

  function renderEvents(events) {
    const sorted = events.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
    dom.eventsList.innerHTML = '';

    sorted.forEach((event) => {
      const eventItem = document.createElement('article');
      eventItem.className = 'event-item';

      const wrapper = document.createElement('div');
      const eventTitle = document.createElement('p');
      eventTitle.className = 'event-card-title mb-1';
      eventTitle.textContent = event.title;

      const eventMeta = document.createElement('div');
      eventMeta.className = 'event-meta';
      const eventDate = document.createElement('span');
      eventDate.textContent = formatDate(event.date);
      const eventType = document.createElement('span');
      eventType.textContent = event.type || 'Personal';
      eventMeta.append(eventDate, eventType);

      wrapper.append(eventTitle, eventMeta);
      eventItem.appendChild(wrapper);
      dom.eventsList.appendChild(eventItem);
    });
  }

  function renderCalendar(events) {
    const today = new Date();
    const days = Array.from({ length: 5 }).map((_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);
      return date;
    });

    dom.calendarGrid.innerHTML = '';

    days.forEach((day) => {
      const matchingEvents = events.filter((event) => {
        const eventDate = new Date(event.date);
        return (
          eventDate.getDate() === day.getDate() &&
          eventDate.getMonth() === day.getMonth() &&
          eventDate.getFullYear() === day.getFullYear()
        );
      });

      const dayElement = document.createElement('div');
      dayElement.className = 'calendar-day';
      dayElement.innerHTML = `
        <span class="text-muted">${day.toLocaleDateString('es-PE', { weekday: 'short' })}</span>
        <strong>${day.getDate()}</strong>
        <div class="calendar-dots">
          ${matchingEvents.map(() => '<span class="calendar-dot"></span>').join('')}
        </div>
      `;

      dom.calendarGrid.appendChild(dayElement);
    });
  }

  function attachEvents() {
    if (window.StudyFlowUI?.attachSidebarHandlers) {
      window.StudyFlowUI.attachSidebarHandlers();
    }
  }

  function initialize() {
    const session = getCurrentSession();
    if (!session) {
      redirectToLogin();
      return;
    }

    let tasks = [];
    let events = [];
    let courses = [];

    syncUserIdentity();

    const renderDashboard = () => {
      syncUserIdentity();
      const storedCourses = getOrCreateSampleData(COURSES_KEY, sampleCourses);
      const storedTasks = getOrCreateSampleData(TASKS_KEY, sampleTasks);
      const storedEvents = getOrCreateSampleData(EVENTS_KEY, sampleEvents);
      courses = Array.isArray(storedCourses) ? storedCourses : sampleCourses;
      tasks = Array.isArray(storedTasks) ? storedTasks : sampleTasks;
      events = Array.isArray(storedEvents) ? storedEvents : sampleEvents;
      renderMetrics(courses, tasks);
      renderCourses(courses);
      renderTasks(tasks);
      renderEvents(events);
      renderCalendar(events);
    };

    renderDashboard();
    attachEvents();
    window.addEventListener('studyflow:courses-updated', renderDashboard);
    window.addEventListener('studyflow:tasks-updated', renderDashboard);
    window.addEventListener('studyflow:events-updated', renderDashboard);
    window.addEventListener('studyflow:session-updated', syncUserIdentity);
    window.addEventListener('studyflow:profile-updated', syncUserIdentity);
    window.addEventListener('storage', (event) => {
      if ([COURSES_KEY, TASKS_KEY, EVENTS_KEY].includes(event.key)) {
        renderDashboard();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initialize);
})();
