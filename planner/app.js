// @ts-check
/* global loadTasks, saveTasks */

/**
 * Generate a RFC-4122 v4 UUID.
 * Falls back to a timestamp+random string in environments where
 * crypto.randomUUID is unavailable.
 * @returns {string}
 */
function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback: timestamp + random hex
  return Date.now().toString(16) + '-' + Math.random().toString(16).slice(2);
}

/**
 * Render the current task list to #task-list, sorted by order.
 */
function renderTasks() {
  const tasks = loadTasks();
  const list = document.getElementById('task-list');
  if (!list) return;

  list.innerHTML = '';
  tasks
    .slice()
    .sort((a, b) => a.order - b.order)
    .forEach((task) => {
      const li = document.createElement('li');
      li.className = 'task-item';

      const checkbox = /** @type {HTMLInputElement} */ (document.createElement('input'));
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.setAttribute('aria-label', `Mark "${task.title}" complete`);
      li.appendChild(checkbox);

      const titleSpan = document.createElement('span');
      titleSpan.className = 'task-title';
      titleSpan.textContent = task.title;
      li.appendChild(titleSpan);

      if (task.deadline) {
        const deadlineSpan = document.createElement('span');
        deadlineSpan.className = 'task-deadline';
        deadlineSpan.textContent = task.deadline;
        li.appendChild(deadlineSpan);
      }

      const dragHandle = document.createElement('span');
      dragHandle.className = 'drag-handle';
      dragHandle.setAttribute('aria-hidden', 'true');
      dragHandle.textContent = '⠿';
      li.appendChild(dragHandle);

      list.appendChild(li);
    });
}

/**
 * Application entry point.
 */
document.addEventListener('DOMContentLoaded', () => {
  const form = /** @type {HTMLFormElement|null} */ (document.getElementById('task-form'));
  const titleInput = /** @type {HTMLInputElement|null} */ (document.getElementById('title-input'));
  const deadlineInput = /** @type {HTMLInputElement|null} */ (document.getElementById('deadline-input'));
  const titleError = document.getElementById('title-error');

  renderTasks();

  if (!form || !titleInput || !deadlineInput || !titleError) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    if (!title) {
      titleError.textContent = 'Title is required.';
      titleError.hidden = false;
      titleInput.focus();
      return;
    }

    titleError.hidden = true;
    titleError.textContent = '';

    const tasks = loadTasks();
    /** @type {import('./storage.js').Task} */
    const newTask = {
      id: generateId(),
      title,
      deadline: deadlineInput.value || null,
      order: tasks.length,
    };

    saveTasks([...tasks, newTask]);
    renderTasks();
    form.reset();
    titleInput.focus();
  });
});
