import { useState, useRef } from 'react'
import { useTodos } from './useTodos'

export default function App() {
  const { todos, addTodo, toggleTodo, deleteTodo } = useTodos()
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleAdd() {
    if (!input.trim()) return
    addTodo(input)
    setInput('')
    inputRef.current?.focus()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleAdd()
  }

  return (
    <main style={{ maxWidth: 480, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h1>Todo</h1>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          ref={inputRef}
          aria-label="New todo"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="What needs to be done?"
          style={{ flex: 1, padding: '6px 8px', fontSize: 16 }}
        />
        <button onClick={handleAdd} disabled={!input.trim()}>Add</button>
      </div>
      {todos.length === 0 && <p role="status">No todos yet. Add one above.</p>}
      <ul style={{ listStyle: 'none', padding: 0 }} aria-live="polite" aria-atomic="false">
        {todos.map((todo) => (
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
            <span
              style={{
                flex: 1,
                textDecoration: todo.completed ? 'line-through' : 'none',
                color: todo.completed ? '#888' : 'inherit',
              }}
            >
              {todo.text}
            </span>
            <button
              onClick={() => deleteTodo(todo.id)}
              aria-label={`Delete: ${todo.text}`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
