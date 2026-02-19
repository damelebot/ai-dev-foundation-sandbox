import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

beforeEach(() => {
  localStorage.clear()
})

describe('Todo App', () => {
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

  it('does not add a blank todo when pressing Enter on empty input', async () => {
    render(<App />)
    const input = screen.getByLabelText('New todo')
    await userEvent.type(input, '{Enter}')
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('trims whitespace from todo text', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), '  Spaced text  {Enter}')
    expect(screen.getByText('Spaced text')).toBeInTheDocument()
  })

  it('toggles a todo as completed', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Read book{Enter}')
    const checkbox = screen.getByLabelText('Toggle: Read book')
    expect(checkbox).not.toBeChecked()
    await userEvent.click(checkbox)
    expect(checkbox).toBeChecked()
  })

  it('toggles a completed todo back to incomplete', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Task to toggle{Enter}')
    const checkbox = screen.getByLabelText('Toggle: Task to toggle')
    await userEvent.click(checkbox)
    expect(checkbox).toBeChecked()
    await userEvent.click(checkbox)
    expect(checkbox).not.toBeChecked()
  })

  it('deletes a todo', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Clean house{Enter}')
    expect(screen.getByText('Clean house')).toBeInTheDocument()
    await userEvent.click(screen.getByLabelText('Delete: Clean house'))
    expect(screen.queryByText('Clean house')).not.toBeInTheDocument()
  })

  it('manages multiple todos correctly', async () => {
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'First task{Enter}')
    await userEvent.type(screen.getByLabelText('New todo'), 'Second task{Enter}')
    await userEvent.type(screen.getByLabelText('New todo'), 'Third task{Enter}')
    
    const initialCount = 3
    expect(screen.getAllByRole('listitem')).toHaveLength(initialCount)
    expect(screen.getByText('First task')).toBeInTheDocument()
    expect(screen.getByText('Second task')).toBeInTheDocument()
    expect(screen.getByText('Third task')).toBeInTheDocument()
    
    await userEvent.click(screen.getByLabelText('Toggle: Second task'))
    expect(screen.getByLabelText('Toggle: Second task')).toBeChecked()
    
    await userEvent.click(screen.getByLabelText('Delete: First task'))
    expect(screen.getAllByRole('listitem')).toHaveLength(initialCount - 1)
  })

  it('persists todos to localStorage', async () => {
    const { unmount } = render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Persistent task{Enter}')
    unmount()

    render(<App />)
    expect(screen.getByText('Persistent task')).toBeInTheDocument()
  })

  it('renders empty list when localStorage contains invalid JSON', () => {
    localStorage.setItem('todos', 'not-valid-json{{{')
    render(<App />)
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('renders empty list when localStorage payload is not an array', () => {
    localStorage.setItem('todos', JSON.stringify({ id: '1', text: 'bad', completed: false }))
    render(<App />)
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
  })

  it('filters out malformed items from localStorage array', () => {
    localStorage.setItem(
      'todos',
      JSON.stringify([
        { bad: 'shape' },
        { id: '1', text: 'Good item', completed: false },
      ]),
    )
    render(<App />)
    expect(screen.getByText('Good item')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  it('does not crash when localStorage.setItem throws', async () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    render(<App />)
    await userEvent.type(screen.getByLabelText('New todo'), 'Test item{Enter}')
    expect(screen.getByText('Test item')).toBeInTheDocument()
    spy.mockRestore()
  })

  it('disables Add button when input is empty or whitespace only', async () => {
    render(<App />)
    const addButton = screen.getByRole('button', { name: 'Add' })
    expect(addButton).toBeDisabled()
    
    await userEvent.type(screen.getByLabelText('New todo'), 'Text')
    expect(addButton).not.toBeDisabled()
    
    await userEvent.clear(screen.getByLabelText('New todo'))
    expect(addButton).toBeDisabled()
    
    await userEvent.type(screen.getByLabelText('New todo'), '   ')
    expect(addButton).toBeDisabled()
  })

  it('returns focus to input after adding a todo', async () => {
    render(<App />)
    const input = screen.getByLabelText('New todo')
    await userEvent.type(input, 'Focus test')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(input).toHaveFocus()
  })
})
