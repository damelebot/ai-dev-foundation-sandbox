import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const STORAGE_KEY = 'todos-v2'

beforeEach(() => {
  localStorage.clear()
})

// ---------------------------------------------------------------------------
// Add
// ---------------------------------------------------------------------------
describe('Add todo', () => {
  it('adds a todo when Add is clicked', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Buy milk')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByText('Buy milk')).toBeInTheDocument()
  })

  it('adds a todo when Enter is pressed', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Walk dog{Enter}')
    expect(screen.getByText('Walk dog')).toBeInTheDocument()
  })

  it('does not add a blank todo', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('trims whitespace from todo text', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), '  Spaced text  {Enter}')
    expect(screen.getByText('Spaced text')).toBeInTheDocument()
  })

  it('disables Add button when input is empty or whitespace only', async () => {
    render(<App />)
    const addButton = screen.getByRole('button', { name: 'Add' })
    expect(addButton).toBeDisabled()

    await userEvent.type(screen.getByLabelText('New todo'), 'Text')
    expect(addButton).not.toBeDisabled()

    await userEvent.clear(screen.getByLabelText('New todo'))
    expect(addButton).toBeDisabled()
  })

  it('clears input and returns focus after adding', async () => {
    render(<App />)
    const input = screen.getByLabelText('New todo')
    await userEvent.type(input, 'Focus test')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(input).toHaveFocus()
    expect(input).toHaveValue('')
  })
})

// ---------------------------------------------------------------------------
// Toggle
// ---------------------------------------------------------------------------
describe('Toggle todo', () => {
  it('marks a todo as completed', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Read book{Enter}')
    const checkbox = screen.getByLabelText('Toggle: Read book')
    expect(checkbox).not.toBeChecked()
    await userEvent.click(checkbox)
    expect(checkbox).toBeChecked()
  })

  it('toggles a completed todo back to active', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Toggle me{Enter}')
    const checkbox = screen.getByLabelText('Toggle: Toggle me')
    await userEvent.click(checkbox)
    expect(checkbox).toBeChecked()
    await userEvent.click(checkbox)
    expect(checkbox).not.toBeChecked()
  })
})

// ---------------------------------------------------------------------------
// Delete
// ---------------------------------------------------------------------------
describe('Delete todo', () => {
  it('removes the todo from the list', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Clean house{Enter}')
    expect(screen.getByText('Clean house')).toBeInTheDocument()
    await userEvent.click(screen.getByLabelText('Delete: Clean house'))
    expect(screen.queryByText('Clean house')).not.toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------
// Inline edit
// ---------------------------------------------------------------------------
describe('Inline edit', () => {
  it('enters edit mode on double-click', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Original{Enter}')
    await userEvent.dblClick(screen.getByText('Original'))
    expect(screen.getByLabelText('Edit: Original')).toBeInTheDocument()
  })

  it('saves the new text on Enter', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Old text{Enter}')
    await userEvent.dblClick(screen.getByText('Old text'))
    const editInput = screen.getByLabelText('Edit: Old text')
    await userEvent.clear(editInput)
    await userEvent.type(editInput, 'New text{Enter}')
    expect(screen.getByText('New text')).toBeInTheDocument()
    expect(screen.queryByText('Old text')).not.toBeInTheDocument()
  })

  it('cancels edit on Escape, keeping original text', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Stay{Enter}')
    await userEvent.dblClick(screen.getByText('Stay'))
    const editInput = screen.getByLabelText('Edit: Stay')
    await userEvent.clear(editInput)
    await userEvent.type(editInput, 'Discard{Escape}')
    expect(screen.getByText('Stay')).toBeInTheDocument()
    expect(screen.queryByText('Discard')).not.toBeInTheDocument()
  })

  it('does not save when edit text is blank', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Keep me{Enter}')
    await userEvent.dblClick(screen.getByText('Keep me'))
    const editInput = screen.getByLabelText('Edit: Keep me')
    await userEvent.clear(editInput)
    await userEvent.type(editInput, '{Enter}')
    expect(screen.getByText('Keep me')).toBeInTheDocument()
  })

  it('trims whitespace when saving an edit', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Trim me{Enter}')
    await userEvent.dblClick(screen.getByText('Trim me'))
    const editInput = screen.getByLabelText('Edit: Trim me')
    await userEvent.clear(editInput)
    await userEvent.type(editInput, '  Trimmed  {Enter}')
    expect(screen.getByText('Trimmed')).toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------
// Filter
// ---------------------------------------------------------------------------
describe('Filter', () => {
  async function setup() {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Task A{Enter}')
    await userEvent.type(screen.getByLabelText('New todo'), 'Task B{Enter}')
    await userEvent.click(screen.getByLabelText('Toggle: Task A'))
  }

  it('All filter shows every todo', async () => {
    await setup()
    await userEvent.click(screen.getByRole('button', { name: 'All' }))
    expect(screen.getByText('Task A')).toBeInTheDocument()
    expect(screen.getByText('Task B')).toBeInTheDocument()
  })

  it('Active filter shows only incomplete todos', async () => {
    await setup()
    await userEvent.click(screen.getByRole('button', { name: 'Active' }))
    expect(screen.queryByText('Task A')).not.toBeInTheDocument()
    expect(screen.getByText('Task B')).toBeInTheDocument()
  })

  it('Completed filter shows only completed todos', async () => {
    await setup()
    await userEvent.click(screen.getByRole('button', { name: 'Completed' }))
    expect(screen.getByText('Task A')).toBeInTheDocument()
    expect(screen.queryByText('Task B')).not.toBeInTheDocument()
  })

  it('filter buttons have aria-pressed reflecting active filter', async () => {
    render(<App />)
    const allBtn = screen.getByRole('button', { name: 'All' })
    const activeBtn = screen.getByRole('button', { name: 'Active' })
    expect(allBtn).toHaveAttribute('aria-pressed', 'true')
    expect(activeBtn).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(activeBtn)
    expect(allBtn).toHaveAttribute('aria-pressed', 'false')
    expect(activeBtn).toHaveAttribute('aria-pressed', 'true')
  })
})

// ---------------------------------------------------------------------------
// localStorage persistence
// ---------------------------------------------------------------------------
describe('localStorage persistence', () => {
  it('persists todos across remount', async () => {
    const { unmount } = render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Persistent{Enter}')
    unmount()
    render(<App />)
    expect(screen.getByText('Persistent')).toBeInTheDocument()
  })

  it('renders empty list when localStorage contains invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY, 'not-valid-json{{{')
    render(<App />)
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('renders empty list when localStorage payload is not an array', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ id: '1', text: 'bad', completed: false }),
    )
    render(<App />)
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('filters out malformed items from localStorage array', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { bad: 'shape' },
        { id: '1', text: 'Good item', completed: false },
        { id: 2, text: 'Bad id type', completed: false },
        { id: '3', text: 42, completed: false },
        { id: '4', text: 'No completed field' },
      ]),
    )
    render(<App />)
    expect(screen.getByText('Good item')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  it('renders empty list when localStorage holds null', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(null))
    render(<App />)
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('does not crash when localStorage.setItem throws', async () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Quota item{Enter}')
    expect(screen.getByText('Quota item')).toBeInTheDocument()
    spy.mockRestore()
  })
})
