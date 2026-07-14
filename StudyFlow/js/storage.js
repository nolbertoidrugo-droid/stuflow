(() => {
  'use strict';

  const STORAGE_KEYS = {
    AUTH: 'studyflow-auth',
    SESSION: 'studyflow-session',
    COURSES: 'studyflow-courses',
    TASKS: 'studyflow-tasks',
    PROGRESS: 'studyflow-progress',
    EVENTS: 'studyflow-events',
    THEME: 'studyflow-theme',
    REMEMBERED_EMAIL: 'studyflow-remembered-email'
  };

  function readJSON(key, fallback) {
    try {
      const stored = localStorage.getItem(key);
      if (!stored) {
        return fallback;
      }

      const parsed = JSON.parse(stored);
      return parsed;
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function createDefaultCourses() {
    return [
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
  }

  function createDefaultTasks() {
    return [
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
  }

  function createDefaultEvents() {
    return [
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
  }

  function getUsers() {
    return readJSON(STORAGE_KEYS.AUTH, []);
  }

  function saveUsers(users) {
    writeJSON(STORAGE_KEYS.AUTH, users);
    window.dispatchEvent(new CustomEvent('studyflow:profile-updated', { detail: { users } }));
  }

  function getSession() {
    return readJSON(STORAGE_KEYS.SESSION, null);
  }

  function saveSession(session) {
    writeJSON(STORAGE_KEYS.SESSION, session);
    window.dispatchEvent(new CustomEvent('studyflow:session-updated', { detail: { session } }));
  }

  function clearSession() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    window.dispatchEvent(new CustomEvent('studyflow:session-updated', { detail: { session: null } }));
  }

  function getCourses() {
    const stored = readJSON(STORAGE_KEYS.COURSES, null);
    if (!stored) {
      const defaults = createDefaultCourses();
      writeJSON(STORAGE_KEYS.COURSES, defaults);
      return defaults;
    }

    return Array.isArray(stored) ? stored : createDefaultCourses();
  }

  function saveCourses(courses) {
    writeJSON(STORAGE_KEYS.COURSES, courses);
    window.dispatchEvent(new CustomEvent('studyflow:courses-updated', { detail: { courses } }));
  }

  function getTasks() {
    const stored = readJSON(STORAGE_KEYS.TASKS, null);
    if (!stored) {
      const defaults = createDefaultTasks();
      writeJSON(STORAGE_KEYS.TASKS, defaults);
      return defaults;
    }

    return Array.isArray(stored) ? stored : createDefaultTasks();
  }

  function saveTasks(tasks) {
    writeJSON(STORAGE_KEYS.TASKS, tasks);
    writeJSON(STORAGE_KEYS.PROGRESS, {
      total: tasks.length,
      completed: tasks.filter((task) => task.status === 'Completada').length,
      progress: tasks.length ? Math.round((tasks.filter((task) => task.status === 'Completada').length / tasks.length) * 100) : 0
    });
    window.dispatchEvent(new CustomEvent('studyflow:tasks-updated', { detail: { tasks } }));
  }

  function getEvents() {
    const stored = readJSON(STORAGE_KEYS.EVENTS, null);
    if (!stored) {
      const defaults = createDefaultEvents();
      writeJSON(STORAGE_KEYS.EVENTS, defaults);
      return defaults;
    }

    return Array.isArray(stored) ? stored : createDefaultEvents();
  }

  function saveEvents(events) {
    writeJSON(STORAGE_KEYS.EVENTS, events);
    window.dispatchEvent(new CustomEvent('studyflow:events-updated', { detail: { events } }));
  }

  function getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  }

  function saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }

  function getRememberedEmail() {
    return localStorage.getItem(STORAGE_KEYS.REMEMBERED_EMAIL);
  }

  function saveRememberedEmail(email) {
    localStorage.setItem(STORAGE_KEYS.REMEMBERED_EMAIL, email);
  }

  function clearRememberedEmail() {
    localStorage.removeItem(STORAGE_KEYS.REMEMBERED_EMAIL);
  }

  window.StudyFlowStorage = {
    keys: STORAGE_KEYS,
    getUsers,
    saveUsers,
    getSession,
    saveSession,
    clearSession,
    getCourses,
    saveCourses,
    getTasks,
    saveTasks,
    getEvents,
    saveEvents,
    getTheme,
    saveTheme,
    getRememberedEmail,
    saveRememberedEmail,
    clearRememberedEmail
  };

  window.StudyFlowKeys = STORAGE_KEYS;
})();
