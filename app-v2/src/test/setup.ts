import '@testing-library/jest-dom'
import { vi } from 'vitest'

// vitest 4 + jsdom does not expose a real Storage instance by default.
// Provide a simple in-memory implementation so tests can use localStorage APIs.
const storage: Record<string, string> = {}

vi.stubGlobal('localStorage', {
  getItem: (key: string) => storage[key] ?? null,
  setItem: (key: string, value: string) => {
    storage[key] = String(value)
  },
  removeItem: (key: string) => {
    delete storage[key]
  },
  clear: () => {
    for (const key of Object.keys(storage)) {
      delete storage[key]
    }
  },
  get length() {
    return Object.keys(storage).length
  },
  key: (index: number) => Object.keys(storage)[index] ?? null,
})
