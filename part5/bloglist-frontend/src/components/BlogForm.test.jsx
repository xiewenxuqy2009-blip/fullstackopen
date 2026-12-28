import { describe, test, expect, afterEach, vi } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

afterEach(() => {
  cleanup()
})

describe('<BlogForm />', () => {
  test('calls event handler with the right details when a new blog is created', async () => {
    const createBlog = vi.fn()
    const user = userEvent.setup()

    render(<BlogForm createBlog={createBlog} />)

    const titleInput = screen.getByLabelText(/title/i)
    const authorInput = screen.getByLabelText(/author/i)
    const urlInput = screen.getByLabelText(/url/i)
    const createButton = screen.getByRole('button', { name: 'create' })

    await user.type(titleInput, 'Learning React')
    await user.type(authorInput, 'John Smith')
    await user.type(urlInput, 'https://example.com/react')
    await user.click(createButton)

    expect(createBlog).toHaveBeenCalledTimes(1)
    expect(createBlog).toHaveBeenCalledWith({
      title: 'Learning React',
      author: 'John Smith',
      url: 'https://example.com/react',
    })
  })
})
