(() => {
  'use strict';

  const storage = window.StudyFlowStorage;

  const state = {
    currentDate: new Date(),
    selectedEventId: null,
    editingEvent: null
  };

  const dom = {
    userName: document.getElementById('user-name'),
    userAvatar: document.getElementById('user-avatar'),
    sidebarToggle: document.getElementById('sidebar-toggle'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    logoutButton: document.getElementById('logout-button'),
    currentMonthLabel: document.getElementById('current-month-label'),
    yearSelect: document.getElementById('year-select'),
    prevMonthButton: document.getElementById('prev-month'),
    nextMonthButton: document.getElementById('next-month'),
    eventSearch: document.getElementById('event-search'),
    eventTypeFilter: document.getElementById('event-type-filter'),
    calendarGrid: document.getElementById('calendar-grid'),
    upcomingEvents: document.getElementById('upcoming-events'),
    monthSummary: document.getElementById('month-summary'),
    monthBreakdown: document.getElementById('month-breakdown'),
    addEventButton: document.getElementById('add-event-button'),
    eventModal: document.getElementById('eventModal'),
    eventModalLabel: document.getElementById('eventModalLabel'),
    eventModalSubtitle: document.getElementById('event-modal-subtitle'),
    eventForm: document.getElementById('event-form'),
    eventId: document.getElementById('event-id'),
    eventTitle: document.getElementById('event-title'),
    eventType: document.getElementById('event-type'),
    eventDate: document.getElementById('event-date'),
    eventTime: document.getElementById('event-time'),
    eventCourse: document.getElementById('event-course'),
    eventTask: document.getElementById('event-task'),
    eventDescription: document.getElementById('event-description'),
    saveEventButton: document.getElementById('save-event-button'),
    deleteEventButton: document.getElementById('delete-event-button'),
    deleteEventModal: document.getElementById('deleteEventModal'),
    confirmDeleteEventButton: document.getElementById('confirm-delete-event')
  };

  let events = [];
  let courses = [];
  let tasks = [];
  let eventModalInstance = null;
  let deleteModalInstance = null;

  function getCurrentSession() {
    return storage ? storage.getSession() : null;
  }

  function ensureAuth() {
    const session = getCurrentSession();

    if (!session) {
      window.location.href = 'login.html';
      return false;
    }

    if (dom.userName) {
      dom.userName.textContent = session.name || 'Usuario';
    }

    if (dom.userAvatar) {
      dom.userAvatar.textContent = getInitials(session.name || 'Usuario');
    }

    return true;
  }

  function syncUserIdentity() {
    const session = getCurrentSession();
    if (!session) {
      return;
    }

    if (dom.userName) {
      dom.userName.textContent = session.name || 'Usuario';
    }

    if (dom.userAvatar) {
      dom.userAvatar.textContent = getInitials(session.name || 'Usuario');
    }
  }

  function getInitials(name) {
    if (!name) {
      return 'S';
    }

    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].slice(0, 1).toUpperCase();
    }

    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  function loadData() {
    courses = Array.isArray(storage?.getCourses()) ? storage.getCourses() : [];
    tasks = Array.isArray(storage?.getTasks()) ? storage.getTasks() : [];
    events = Array.isArray(storage?.getEvents()) ? storage.getEvents() : [];
    events = events.map((event) => ({
      ...event,
      title: event.title || 'Sin título',
      type: event.type || 'Personal',
      date: event.date || new Date().toISOString().slice(0, 10)
    }));
  }

  function persistEvents() {
    if (storage) {
      storage.saveEvents(events);
    }
  }

  function formatMonthLabel(date) {
    return date.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
  }

  function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function getEventTypeClass(type) {
    return `event-${(type || 'personal').toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}`;
  }

  function parseEventDate(value) {
    if (!value) {
      return null;
    }

    if (value.includes('T')) {
      return new Date(value);
    }

    return new Date(`${value}T00:00:00`);
  }

  function formatEventDate(value) {
    const parsed = parseEventDate(value);
    if (!parsed || Number.isNaN(parsed.getTime())) {
      return 'Sin fecha';
    }

    return parsed.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatInputDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatInputTime(date) {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  function serializeEventDate(dateValue, timeValue) {
    if (timeValue) {
      return `${dateValue}T${timeValue}`;
    }

    return dateValue;
  }

  function isSameDay(firstDate, secondDate) {
    return firstDate.getFullYear() === secondDate.getFullYear() && firstDate.getMonth() === secondDate.getMonth() && firstDate.getDate() === secondDate.getDate();
  }

  function isSameMonth(firstDate, secondDate) {
    return firstDate.getFullYear() === secondDate.getFullYear() && firstDate.getMonth() === secondDate.getMonth();
  }

  function getTaskCalendarType(task) {
    if (task.priority === 'Alta') {
      return 'Entrega';
    }
    if (task.priority === 'Media') {
      return 'Estudio';
    }
    return 'Entrega';
  }

  function buildCalendarItems() {
    const taskItems = tasks
      .filter((task) => task.dueDate || task.due)
      .map((task) => ({
        id: task.id,
        source: 'task',
        title: task.title,
        type: getTaskCalendarType(task),
        date: task.dueDate || task.due,
        description: task.description || '',
        courseId: task.courseId || '',
        course: task.course || '',
        taskId: task.id,
        task: task.title
      }));

    const eventItems = events.map((event) => ({
      ...event,
      source: 'event'
    }));

    return [...taskItems, ...eventItems];
  }

  function getVisibleItems() {
    const query = dom.eventSearch.value.trim().toLowerCase();
    const type = dom.eventTypeFilter.value;

    return buildCalendarItems().filter((item) => {
      const matchesQuery = !query || [item.title, item.description, item.type].some((value) => (value || '').toLowerCase().includes(query));
      const matchesType = type === 'all' || item.type === type;
      return matchesQuery && matchesType;
    });
  }

  function populateSelects() {
    dom.eventCourse.innerHTML = '<option value="">Sin curso</option>';
    dom.eventTask.innerHTML = '<option value="">Sin tarea</option>';

    courses.forEach((course) => {
      const option = document.createElement('option');
      option.value = course.id;
      option.textContent = course.title;
      dom.eventCourse.appendChild(option);
    });

    tasks.forEach((task) => {
      const option = document.createElement('option');
      option.value = task.id;
      option.textContent = task.title;
      dom.eventTask.appendChild(option);
    });
  }

  function refreshYearSelect() {
    const currentYear = state.currentDate.getFullYear();
    const startYear = currentYear - 3;
    const endYear = currentYear + 3;

    dom.yearSelect.innerHTML = '';

    for (let year = startYear; year <= endYear; year += 1) {
      const option = document.createElement('option');
      option.value = year;
      option.textContent = year;
      if (year === currentYear) {
        option.selected = true;
      }
      dom.yearSelect.appendChild(option);
    }
  }

  function resetForm() {
    dom.eventForm.reset();
    dom.eventId.value = '';
    dom.eventDate.value = formatInputDate(state.currentDate);
    dom.eventTime.value = '';
    dom.eventCourse.value = '';
    dom.eventTask.value = '';
    dom.eventModalLabel.textContent = 'Crear evento';
    dom.eventModalSubtitle.textContent = 'Registra un nuevo compromiso académico.';
    dom.deleteEventButton.classList.add('d-none');
    state.selectedEventId = null;
    state.editingEvent = null;
  }

  function openModal(eventItem = null) {
    if (!eventItem) {
      resetForm();
      const defaultDate = state.currentDate;
      dom.eventDate.value = formatInputDate(defaultDate);
      eventModalInstance.show();
      return;
    }

    const parsedDate = parseEventDate(eventItem.date);
    dom.eventId.value = eventItem.id;
    dom.eventTitle.value = eventItem.title || '';
    dom.eventType.value = eventItem.type || 'Examen';
    dom.eventDate.value = parsedDate ? formatInputDate(parsedDate) : formatInputDate(state.currentDate);
    dom.eventTime.value = parsedDate ? formatInputTime(parsedDate) : '';
    dom.eventCourse.value = eventItem.courseId || '';
    dom.eventTask.value = eventItem.taskId || '';
    dom.eventDescription.value = eventItem.description || '';
    dom.eventModalLabel.textContent = 'Editar evento';
    dom.eventModalSubtitle.textContent = 'Actualiza los detalles de este compromiso.';
    dom.deleteEventButton.classList.remove('d-none');
    state.selectedEventId = eventItem.id;
    state.editingEvent = eventItem;
    eventModalInstance.show();
  }

  function saveEvent() {
    const title = dom.eventTitle.value.trim();
    const type = dom.eventType.value;
    const dateValue = dom.eventDate.value;
    const timeValue = dom.eventTime.value;

    if (!title || !dateValue) {
      dom.eventTitle.focus();
      return;
    }

    const course = courses.find((item) => item.id === dom.eventCourse.value);
    const task = tasks.find((item) => item.id === dom.eventTask.value);
    const payload = {
      id: state.editingEvent?.id || `event-${Date.now()}`,
      title,
      type,
      date: serializeEventDate(dateValue, timeValue),
      description: dom.eventDescription.value.trim(),
      courseId: dom.eventCourse.value || '',
      course: course ? course.title : '',
      taskId: dom.eventTask.value || '',
      task: task ? task.title : ''
    };

    if (state.editingEvent) {
      events = events.map((event) => (event.id === state.editingEvent.id ? payload : event));
    } else {
      events.push(payload);
    }

    persistEvents();
    render();
    eventModalInstance.hide();
    resetForm();
  }

  function deleteEvent() {
    if (!state.selectedEventId) {
      return;
    }

    events = events.filter((event) => event.id !== state.selectedEventId);
    persistEvents();
    render();
    deleteModalInstance.hide();
    eventModalInstance.hide();
    resetForm();
  }

  function renderCalendar() {
    const year = state.currentDate.getFullYear();
    const month = state.currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = firstDayOfMonth.getDay();
    const previousMonthDays = new Date(year, month, 0).getDate();
    const visibleItems = getVisibleItems();
    const cells = [];

    for (let index = firstDayIndex; index > 0; index -= 1) {
      const dayNumber = previousMonthDays - index + 1;
      cells.push({
        date: new Date(year, month - 1, dayNumber),
        isOtherMonth: true
      });
    }

    for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber += 1) {
      cells.push({
        date: new Date(year, month, dayNumber),
        isOtherMonth: false
      });
    }

    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      cells.push({
        date: new Date(year, month + 1, nextDay),
        isOtherMonth: true
      });
      nextDay += 1;
    }

    dom.currentMonthLabel.textContent = capitalize(formatMonthLabel(state.currentDate));
    dom.calendarGrid.innerHTML = cells.map((cell) => {
      const eventsForDay = visibleItems.filter((item) => {
        const parsedDate = parseEventDate(item.date);
        return parsedDate && isSameDay(parsedDate, cell.date);
      });
      const isToday = isSameDay(cell.date, new Date());
      const className = [
        'calendar-day-cell',
        cell.isOtherMonth ? 'other-month' : '',
        isToday ? 'today' : '',
        eventsForDay.length ? 'has-events' : ''
      ].filter(Boolean).join(' ');

      return `
        <button type="button" class="${className}" data-date="${formatInputDate(cell.date)}">
          <div class="calendar-day-header">
            <span class="calendar-day-number">${cell.date.getDate()}</span>
            ${eventsForDay.length ? '<span class="day-indicator"></span>' : ''}
          </div>
          <div class="day-events">
            ${eventsForDay.slice(0, 2).map((item) => `
              <span class="calendar-event-pill ${getEventTypeClass(item.type)}" data-item-id="${item.id}" data-item-source="${item.source}">
                <i class="bi bi-circle-fill"></i>
                ${item.title}
              </span>
            `).join('')}
            ${eventsForDay.length > 2 ? `<span class="more-events">+${eventsForDay.length - 2} más</span>` : ''}
          </div>
        </button>
      `;
    }).join('');
  }

  function renderUpcomingEvents() {
    const visibleItems = getVisibleItems()
      .slice()
      .sort((first, second) => new Date(first.date) - new Date(second.date))
      .slice(0, 5);

    if (!visibleItems.length) {
      dom.upcomingEvents.innerHTML = '<div class="empty-state">No hay eventos que coincidan con tu búsqueda.</div>';
      return;
    }

    dom.upcomingEvents.innerHTML = visibleItems.map((item) => {
      const parsedDate = parseEventDate(item.date);
      const metaDate = parsedDate ? parsedDate.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Sin fecha';
      const metaTime = parsedDate && String(item.date).includes('T')
        ? parsedDate.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
        : '';
      const meta = metaTime ? `${metaDate} · ${metaTime}` : metaDate;
      const sourceLabel = item.source === 'task' ? 'Tarea' : 'Evento';

      return `
        <article class="upcoming-event-card">
          <div class="upcoming-event-title">${item.title}</div>
          <div class="upcoming-event-meta">${meta}</div>
          <span class="upcoming-event-type ${getEventTypeClass(item.type)}">${sourceLabel} · ${item.type}</span>
        </article>
      `;
    }).join('');
  }

  function renderSummary() {
    const monthEvents = getVisibleItems().filter((item) => {
      const parsedDate = parseEventDate(item.date);
      return parsedDate && isSameMonth(parsedDate, state.currentDate);
    });

    dom.monthSummary.textContent = `${monthEvents.length} evento${monthEvents.length === 1 ? '' : 's'}`;

    if (!monthEvents.length) {
      dom.monthBreakdown.innerHTML = '<div class="empty-state">No hay eventos registrados en este mes.</div>';
      return;
    }

    const breakdown = monthEvents.reduce((accumulator, item) => {
      accumulator[item.type] = (accumulator[item.type] || 0) + 1;
      return accumulator;
    }, {});

    dom.monthBreakdown.innerHTML = Object.entries(breakdown)
      .map(([type, count]) => `
        <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
          <span>${type}</span>
          <span class="fw-semibold">${count}</span>
        </div>
      `)
      .join('');
  }

  function render() {
    refreshYearSelect();
    renderCalendar();
    renderUpcomingEvents();
    renderSummary();
  }

  function bindEvents() {
    if (window.StudyFlowUI?.attachSidebarHandlers) {
      window.StudyFlowUI.attachSidebarHandlers();
    }

    dom.prevMonthButton?.addEventListener('click', () => {
      state.currentDate = new Date(state.currentDate.getFullYear(), state.currentDate.getMonth() - 1, 1);
      render();
    });

    dom.nextMonthButton?.addEventListener('click', () => {
      state.currentDate = new Date(state.currentDate.getFullYear(), state.currentDate.getMonth() + 1, 1);
      render();
    });

    dom.yearSelect?.addEventListener('change', (event) => {
      const year = Number(event.target.value);
      state.currentDate = new Date(year, state.currentDate.getMonth(), 1);
      render();
    });

    dom.eventSearch?.addEventListener('input', render);
    dom.eventTypeFilter?.addEventListener('change', render);
    window.addEventListener('studyflow:tasks-updated', () => {
      loadData();
      populateSelects();
      render();
    });
    window.addEventListener('studyflow:session-updated', syncUserIdentity);
    window.addEventListener('studyflow:profile-updated', syncUserIdentity);
    window.addEventListener('studyflow:events-updated', () => {
      loadData();
      populateSelects();
      render();
    });
    window.addEventListener('storage', (event) => {
      if (event.key === 'studyflow-tasks' || event.key === 'studyflow-events') {
        loadData();
        populateSelects();
        render();
      }
    });

    dom.addEventButton?.addEventListener('click', () => openModal());
    dom.saveEventButton?.addEventListener('click', saveEvent);
    dom.deleteEventButton?.addEventListener('click', () => deleteModalInstance.show());
    dom.confirmDeleteEventButton?.addEventListener('click', deleteEvent);

    dom.eventForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      saveEvent();
    });

    dom.calendarGrid?.addEventListener('click', (event) => {
      const eventPill = event.target.closest('.calendar-event-pill');
      if (eventPill) {
        const itemId = eventPill.dataset.itemId;
        const itemSource = eventPill.dataset.itemSource;

        if (itemSource === 'event') {
          const targetEvent = events.find((item) => item.id === itemId);
          if (targetEvent) {
            openModal(targetEvent);
          }
        } else {
          const taskItem = tasks.find((item) => item.id === itemId);
          if (taskItem) {
            openModal({
              id: taskItem.id,
              title: taskItem.title,
              type: getTaskCalendarType(taskItem),
              date: taskItem.dueDate || taskItem.due,
              description: taskItem.description || '',
              courseId: taskItem.courseId || '',
              taskId: taskItem.id,
              task: taskItem.title
            });
          }
        }
        return;
      }

      const dayCell = event.target.closest('.calendar-day-cell');
      if (dayCell) {
        const selectedDate = dayCell.dataset.date;
        const dateValue = parseEventDate(selectedDate) || state.currentDate;
        state.currentDate = new Date(dateValue.getFullYear(), dateValue.getMonth(), 1);
        openModal({ date: selectedDate });
      }
    });

    dom.eventModal?.addEventListener('hidden.bs.modal', resetForm);
  }

  function init() {
    if (!ensureAuth()) {
      return;
    }

    loadData();
    populateSelects();
    bindEvents();
    resetForm();
    render();

    eventModalInstance = new bootstrap.Modal(dom.eventModal);
    deleteModalInstance = new bootstrap.Modal(dom.deleteEventModal);
  }

  init();
})();
