(() => {
  'use strict';

  const storage = window.StudyFlowStorage;
  let courses = [];
  let tasks = [];
  let events = [];
  let taskChart = null;
  let courseChart = null;
  let resizeTimer = null;

  const dom = {
    title: document.getElementById('stats-title'),
    subtitle: document.getElementById('stats-subtitle'),
    summaryPills: document.getElementById('summary-pills'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    logoutButton: document.getElementById('logout-button'),
    cards: {
      tasks: document.getElementById('metric-tasks'),
      completed: document.getElementById('metric-completed'),
      courseProgress: document.getElementById('metric-progress'),
      nextEvent: document.getElementById('metric-event')
    },
    chartTasks: document.getElementById('tasksChart'),
    chartCourses: document.getElementById('coursesChart'),
    insightsList: document.getElementById('insights-list'),
    userName: document.getElementById('user-name'),
    userAvatar: document.getElementById('user-avatar')
  };

  function getInitials(name) {
    if (!name) return 'S';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  function loadData() {
    courses = Array.isArray(storage?.getCourses()) ? storage.getCourses() : [];
    tasks = Array.isArray(storage?.getTasks()) ? storage.getTasks() : [];
    events = Array.isArray(storage?.getEvents()) ? storage.getEvents() : [];
  }

  function formatDate(dateString) {
    if (!dateString) return 'Sin fecha';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function getStatus(task) {
    const status = task.status || '';
    if (status === 'Completada' || status === 'done') return 'Completada';
    if (status === 'En progreso' || status === 'in-progress') return 'En progreso';
    return 'Pendiente';
  }

  function getNextEvent() {
    const upcoming = events
      .slice()
      .filter((event) => new Date(event.date) >= new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    return upcoming[0] || null;
  }

  function getStatsSnapshot() {
    const completedCount = tasks.filter((task) => getStatus(task) === 'Completada').length;
    const pendingCount = tasks.length - completedCount;
    const averageProgress = courses.length
      ? Math.round(courses.reduce((sum, course) => sum + Number(course.progress || 0), 0) / courses.length)
      : 0;
    const completionRate = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
    const nextEvent = getNextEvent();

    return {
      completedCount,
      pendingCount,
      averageProgress,
      completionRate,
      nextEvent
    };
  }

  function buildSummaryPills() {
    const { completedCount, pendingCount, averageProgress } = getStatsSnapshot();

    dom.summaryPills.innerHTML = `
      <div class="summary-pill" tabindex="0">
        <div class="small text-muted">Ritmo</div>
        <div class="fw-semibold">${averageProgress}%</div>
      </div>
      <div class="summary-pill" tabindex="0">
        <div class="small text-muted">Pendientes</div>
        <div class="fw-semibold">${pendingCount}</div>
      </div>
      <div class="summary-pill" tabindex="0">
        <div class="small text-muted">Completadas</div>
        <div class="fw-semibold">${completedCount}</div>
      </div>
    `;
  }

  function renderMetrics() {
    const { completedCount, pendingCount, averageProgress, completionRate, nextEvent } = getStatsSnapshot();

    dom.cards.tasks.textContent = tasks.length;
    dom.cards.completed.textContent = completedCount;
    dom.cards.courseProgress.textContent = `${averageProgress}%`;
    dom.cards.nextEvent.textContent = nextEvent ? `${nextEvent.title} • ${formatDate(nextEvent.date)}` : 'Sin eventos próximos';
    dom.subtitle.textContent = `${completionRate}% de tus tareas están listas. ${pendingCount} pendientes por cerrar.`;
  }

  function destroyCharts() {
    if (taskChart) {
      taskChart.destroy();
      taskChart = null;
    }
    if (courseChart) {
      courseChart.destroy();
      courseChart = null;
    }
  }

  function createTasksChart() {
    const labels = ['Pendientes', 'En progreso', 'Completadas'];
    const values = [
      tasks.filter((task) => getStatus(task) === 'Pendiente').length,
      tasks.filter((task) => getStatus(task) === 'En progreso').length,
      tasks.filter((task) => getStatus(task) === 'Completada').length
    ];

    const ctx = dom.chartTasks?.getContext('2d');
    if (!ctx) return;

    taskChart = new window.Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Tareas',
          data: values,
          backgroundColor: ['#f59e0b', '#4f46e5', '#22c55e'],
          borderRadius: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, ticks: { precision: 0 } }
        },
        plugins: { legend: { display: false } }
      }
    });
  }

  function createCoursesChart() {
    const labels = courses.map((course) => course.title);
    const values = courses.map((course) => Number(course.progress || 0));

    const ctx = dom.chartCourses?.getContext('2d');
    if (!ctx) return;

    courseChart = new window.Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: ['#4f46e5', '#818cf8', '#22c55e', '#f59e0b'],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: { legend: { position: 'bottom' } }
      }
    });
  }

  function renderInsights() {
    const { completedCount, pendingCount, averageProgress } = getStatsSnapshot();

    const insights = [
      {
        title: 'Ritmo general',
        value: `${averageProgress}%`,
        detail: 'Promedio de avance en tus cursos actuales.'
      },
      {
        title: 'Seguimiento activo',
        value: `${completedCount}/${tasks.length}`,
        detail: 'Tareas cerradas frente al total registrado.'
      },
      {
        title: 'Atención recomendada',
        value: `${pendingCount}`,
        detail: 'Tareas aún pendientes para el próximo bloque.'
      }
    ];

    dom.insightsList.innerHTML = insights.map((insight) => `
      <li class="insight-item">
        <div>
          <strong>${insight.title}</strong>
          <div><span>${insight.detail}</span></div>
        </div>
        <div class="fw-semibold text-primary">${insight.value}</div>
      </li>
    `).join('');
  }

  function attachShellEvents() {
    if (window.StudyFlowUI?.attachSidebarHandlers) {
      window.StudyFlowUI.attachSidebarHandlers();
    }
  }

  function render() {
    buildSummaryPills();
    renderMetrics();
    renderInsights();

    if (window.Chart) {
      destroyCharts();
      createTasksChart();
      createCoursesChart();
    }
  }

  function bindEvents() {
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        render();
      }, 120);
    });
  }

  function syncUserIdentity() {
    const session = storage?.getSession();
    if (!session) {
      return;
    }

    dom.userName.textContent = session.name || 'Usuario';
    dom.userAvatar.textContent = getInitials(session.name || 'Usuario');
    dom.title.textContent = `Estadísticas de ${session.name || 'tu semana'}`;
  }

  function initialize() {
    const session = storage?.getSession();
    if (!session) {
      window.location.href = 'login.html';
      return;
    }

    syncUserIdentity();

    loadData();
    attachShellEvents();
    bindEvents();
    render();
    window.addEventListener('studyflow:courses-updated', () => {
      loadData();
      render();
    });
    window.addEventListener('studyflow:tasks-updated', () => {
      loadData();
      render();
    });
    window.addEventListener('studyflow:events-updated', () => {
      loadData();
      render();
    });
    window.addEventListener('studyflow:session-updated', syncUserIdentity);
    window.addEventListener('studyflow:profile-updated', syncUserIdentity);
    window.addEventListener('storage', (event) => {
      if (['studyflow-courses', 'studyflow-tasks', 'studyflow-events'].includes(event.key)) {
        loadData();
        render();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initialize);
})();
