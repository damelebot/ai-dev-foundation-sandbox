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
 * Application entry point.
 * Demonstrates a save → load round-trip and renders task count.
 */
document.addEventListener('DOMContentLoaded', () => {
  // Seed a sample task if storage is empty so the round-trip is visible.
  if (loadTasks().length === 0) {
    /** @type {import('./storage.js').Task} */
    const sample = {
      id: generateId(),
      title: 'My first task',
      deadline: null,
      order: 0,
    };
    saveTasks([sample]);
  }

  const tasks = loadTasks();

  const statusEl = document.getElementById('status');
  if (statusEl) {
    statusEl.textContent = `${tasks.length} task(s) loaded from storage.`;
  }
});
