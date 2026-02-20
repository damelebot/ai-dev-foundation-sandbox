// @ts-check
/**
 * @typedef {{ id: string, title: string, deadline: string | null, order: number }} Task
 */

const STORAGE_KEY = 'planner-tasks';

/**
 * Load tasks from localStorage.
 * Returns an empty array on missing data, invalid JSON, or schema mismatches.
 * @returns {Task[]}
 */
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

/**
 * Persist tasks to localStorage.
 * @param {Task[]} tasks
 * @returns {void}
 */
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Type-guard: checks that an unknown value conforms to the Task shape.
 * @param {unknown} item
 * @returns {item is Task}
 */
function isValidTask(item) {
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof /** @type {any} */ (item).id === 'string' &&
    typeof /** @type {any} */ (item).title === 'string' &&
    (/** @type {any} */ (item).deadline === null ||
      typeof /** @type {any} */ (item).deadline === 'string') &&
    typeof /** @type {any} */ (item).order === 'number'
  );
}
