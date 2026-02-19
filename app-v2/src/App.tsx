import { useState, useRef } from 'react'
import { useTodos } from './useTodos'
import type { Filter } from './types'

const FILTERS: { label: string; value: Filter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Completed', value: 'completed' },
]

export default function App() {
  const { filteredTodos, filter, setFilter, addTodo, toggleTodo, deleteTodo, editTodo } =
    useTodos()
  const [input, setInput] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleAdd() {
    if (!input.trim()) return
    addTodo(input)
    setInput('')
    inputRef.current?.focus()
  }

  function handleAddKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleAdd()
  }

  function startEdit(id: string, currentText: string) {
    setEditingId(id)
    setEditText(currentText)
  }

  function commitEdit(id: string) {
    if (editText.trim()) {
      editTodo(id, editText)
    }
    setEditingId(null)
  }

  function handleEditKeyDown(e: React.KeyboardEvent<HTMLInputElement>, id: string) {
    if (e.key === 'Enter') commitEdit(id)
    if (e.key === 'Escape') setEditingId(null)
  }

  return (
    <main style={{ maxWidth: 520, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h1>Todo v2</h1>

      {/* Add input */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          ref={inputRef}
          aria-label="New todo"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleAddKeyDown}
          placeholder="What needs to be done?"
          style={{ flex: 1, padding: '6px 8px', fontSize: 16 }}
        />
        <button onClick={handleAdd} disabled={!input.trim()}>
          Add
        </button>
      </div>

      {/* Filter buttons */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }} role="group" aria-label="Filter todos">
        {FILTERS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            style={{ fontWeight: filter === value ? 'bold' : 'normal' }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* List */}
      {filteredTodos.length === 0 && (
        <p role="status">No todos here. {filter === 'all' ? 'Add one above.' : ''}</p>
      )}
      <ul style={{ listStyle: 'none', padding: 0 }} aria-live="polite" aria-atomic="false">
        {filteredTodos.map((todo) => (
          <li
            key={todo.id}
            style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
              aria-label={`Toggle: ${todo.text}`}
            />
            {editingId === todo.id ? (
              <input
                aria-label={`Edit: ${todo.text}`}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onBlur={() => commitEdit(todo.id)}
                onKeyDown={(e) => handleEditKeyDown(e, todo.id)}
                style={{ flex: 1, fontSize: 16, padding: '2px 4px' }}
                autoFocus
              />
            ) : (
              <span
                onDoubleClick={() => startEdit(todo.id, todo.text)}
                style={{
                  flex: 1,
                  textDecoration: todo.completed ? 'line-through' : 'none',
                  color: todo.completed ? '#888' : 'inherit',
                  cursor: 'text',
                }}
              >
                {todo.text}
              </span>
            )}
            <button onClick={() => deleteTodo(todo.id)} aria-label={`Delete: ${todo.text}`}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
