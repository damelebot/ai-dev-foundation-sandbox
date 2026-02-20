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

/** @type {string|null} */
let draggingId = null;
/** @type {HTMLElement|null} */
let touchGhost = null;
/** @type {string|null} */
let touchDragId = null;
let touchOffsetX = 0;
let touchOffsetY = 0;

/** @type {import('./storage.js').Task|null} */
let lastDeleted = null;

/** @type {ReturnType<typeof setTimeout>|null} */
let undoTimer = null;

/**
 * Return the closest li[data-id] ancestor (or self), or null.
 * @param {EventTarget|null} target
 * @returns {HTMLElement|null}
 */
function closestTaskItem(target) {
  if (!(target instanceof Element)) return null;
  return /** @type {HTMLElement|null} */ (target.closest('li[data-id]'));
}

/**
 * Move the task with `fromId` to the position of the task with `toId`,
 * reassign sequential order values, persist, and re-render.
 * @param {string} fromId
 * @param {string} toId
 */
function reorderTasks(fromId, toId) {
  if (fromId === toId) return;
  const tasks = loadTasks().slice().sort((a, b) => a.order - b.order);
  const fromIdx = tasks.findIndex((t) => t.id === fromId);
  const toIdx = tasks.findIndex((t) => t.id === toId);
  if (fromIdx === -1 || toIdx === -1) return;
  const [moved] = tasks.splice(fromIdx, 1);
  tasks.splice(toIdx, 0, moved);
  tasks.forEach((t, i) => {
    t.order = i;
  });
  saveTasks(tasks);
  renderTasks();
}

/**
 * Show the undo toast and start the 5-second auto-hide timer.
 * Resets the timer if the toast is already visible.
 */
function showUndo() {
  const toast = document.getElementById('undo-toast');
  if (toast) toast.hidden = false;
  if (undoTimer !== null) clearTimeout(undoTimer);
  undoTimer = setTimeout(() => {
    hideUndo();
  }, 5000);
}

/**
 * Hide the undo toast and cancel any pending auto-hide timer.
 */
function hideUndo() {
  const toast = document.getElementById('undo-toast');
  if (toast) toast.hidden = true;
  if (undoTimer !== null) {
    clearTimeout(undoTimer);
    undoTimer = null;
  }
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
      li.draggable = true;
      li.dataset.id = task.id;

      const checkbox = /** @type {HTMLInputElement} */ (document.createElement('input'));
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.setAttribute('aria-label', `Mark "${task.title}" complete`);
      checkbox.addEventListener('change', () => {
        if (!checkbox.checked) return;
        li.classList.add('removing');
        li.addEventListener(
          'animationend',
          () => {
            if (!li.isConnected) return;
            const current = loadTasks();
            const idx = current.findIndex((t) => t.id === task.id);
            if (idx === -1) return;
            lastDeleted = current[idx];
            const remaining = current.filter((t) => t.id !== task.id);
            remaining.sort((a, b) => a.order - b.order).forEach((t, i) => {
              t.order = i;
            });
            saveTasks(remaining);
            renderTasks();
            showUndo();
          },
          { once: true },
        );
      });
      li.appendChild(checkbox);

      const titleSpan = document.createElement('span');
      titleSpan.className = 'task-title';
      titleSpan.textContent = task.title;
      li.appendChild(titleSpan);

      if (task.deadline) {
        const deadlineSpan = document.createElement('span');
        deadlineSpan.className = 'task-deadline';
        const today = new Date().toISOString().slice(0, 10);
        if (task.deadline < today) {
          deadlineSpan.classList.add('overdue');
        }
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
 * Attach drag-and-drop event handlers to the task list.
 * Must be called once after the initial render.
 */
function attachDragHandlers() {
  const list = document.getElementById('task-list');
  if (!list) return;

  // ── HTML5 Drag and Drop (desktop) ─────────────────────────────────────────

  list.addEventListener('dragstart', (e) => {
    const li = closestTaskItem(e.target);
    if (!li) return;
    draggingId = li.dataset.id || null;
    li.classList.add('dragging');
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  });

  list.addEventListener('dragover', (e) => {
    e.preventDefault();
    const li = closestTaskItem(e.target);
    if (!li || li.dataset.id === draggingId) return;
    list.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
    li.classList.add('drag-over');
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
  });

  list.addEventListener('dragleave', (e) => {
    const li = closestTaskItem(e.target);
    if (!li) return;
    // Ignore if the pointer is still inside the same li (entering a child element)
    if (e.relatedTarget instanceof Node && li.contains(e.relatedTarget)) return;
    li.classList.remove('drag-over');
  });

  list.addEventListener('drop', (e) => {
    e.preventDefault();
    const li = closestTaskItem(e.target);
    if (li && draggingId && li.dataset.id) {
      reorderTasks(draggingId, li.dataset.id);
    }
    list.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
    draggingId = null;
  });

  list.addEventListener('dragend', () => {
    list.querySelectorAll('.dragging, .drag-over').forEach((el) =>
      el.classList.remove('dragging', 'drag-over'),
    );
    draggingId = null;
  });

  // ── Touch (mobile) ────────────────────────────────────────────────────────

  /** @param {TouchEvent} e */
  function onTouchMove(e) {
    if (!touchGhost || !touchDragId) return;
    e.preventDefault();
    const touch = e.touches[0];
    touchGhost.style.top = touch.clientY - touchOffsetY + window.scrollY + 'px';
    touchGhost.style.left = touch.clientX - touchOffsetX + 'px';

    // Temporarily hide the ghost to hit-test the element underneath
    touchGhost.style.visibility = 'hidden';
    const under = document.elementFromPoint(touch.clientX, touch.clientY);
    touchGhost.style.visibility = '';

    list.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
    const target = under ? closestTaskItem(under) : null;
    if (target && target.dataset.id !== touchDragId) {
      target.classList.add('drag-over');
    }
  }

  /** @param {TouchEvent} e */
  function onTouchEnd(e) {
    if (!touchDragId) return;
    const touch = e.changedTouches[0];
    if (touchGhost) touchGhost.style.visibility = 'hidden';
    const under = document.elementFromPoint(touch.clientX, touch.clientY);
    if (touchGhost) touchGhost.style.visibility = '';
    const target = under ? closestTaskItem(under) : null;
    if (target && target.dataset.id && target.dataset.id !== touchDragId) {
      reorderTasks(touchDragId, target.dataset.id);
    }
    cleanupTouch();
  }

  function onTouchCancel() {
    cleanupTouch();
  }

  function cleanupTouch() {
    if (touchGhost) {
      touchGhost.remove();
      touchGhost = null;
    }
    list.querySelectorAll('.dragging, .drag-over').forEach((el) =>
      el.classList.remove('dragging', 'drag-over'),
    );
    touchDragId = null;
    document.removeEventListener('touchmove', onTouchMove);
    document.removeEventListener('touchend', onTouchEnd);
    document.removeEventListener('touchcancel', onTouchCancel);
  }

  list.addEventListener(
    'touchstart',
    (e) => {
      const handle = /** @type {Element} */ (e.target).closest('.drag-handle');
      if (!handle) return;
      const li = closestTaskItem(handle);
      if (!li) return;
      e.preventDefault();
      touchDragId = li.dataset.id || null;
      const touch = e.touches[0];
      const rect = li.getBoundingClientRect();
      touchOffsetX = touch.clientX - rect.left;
      touchOffsetY = touch.clientY - rect.top;
      // Create a visual ghost that follows the finger
      touchGhost = /** @type {HTMLElement} */ (li.cloneNode(true));
      touchGhost.className = 'task-item touch-ghost';
      touchGhost.style.width = rect.width + 'px';
      touchGhost.style.top = rect.top + window.scrollY + 'px';
      touchGhost.style.left = rect.left + 'px';
      document.body.appendChild(touchGhost);
      li.classList.add('dragging');
      document.addEventListener('touchmove', onTouchMove, { passive: false });
      document.addEventListener('touchend', onTouchEnd);
      document.addEventListener('touchcancel', onTouchCancel);
    },
    { passive: false },
  );
}

/**
 * Application entry point.
 */
document.addEventListener('DOMContentLoaded', () => {
  const form = /** @type {HTMLFormElement|null} */ (document.getElementById('task-form'));
  const titleInput = /** @type {HTMLInputElement|null} */ (document.getElementById('title-input'));
  const deadlineInput = /** @type {HTMLInputElement|null} */ (
    document.getElementById('deadline-input')
  );
  const titleError = document.getElementById('title-error');

  renderTasks();
  attachDragHandlers();

  const undoBtn = document.getElementById('undo-btn');
  if (undoBtn) {
    undoBtn.addEventListener('click', () => {
      if (!lastDeleted) return;
      const tasks = loadTasks().slice().sort((a, b) => a.order - b.order);
      const insertAt = Math.min(lastDeleted.order, tasks.length);
      tasks.splice(insertAt, 0, lastDeleted);
      tasks.forEach((t, i) => {
        t.order = i;
      });
      saveTasks(tasks);
      lastDeleted = null;
      hideUndo();
      renderTasks();
    });
  }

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
