import { describe, test, expect, afterEach, vi } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

afterEach(() => {
  cleanup()
})

describe('<Blog />', () => {
  const blog = {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7,
    user: {
      username: 'root',
      name: 'Superuser',
      id: '12345',
    },
  }

  test('renders blog details without like or remove buttons when user is not logged in', () => {
    render(<Blog blog={blog} currentUser={null} />)

    expect(screen.getByText(blog.title, { exact: false })).toBeDefined()
    expect(screen.getByText(blog.author, { exact: false })).toBeDefined()
    expect(screen.getByText(blog.url, { exact: false })).toBeDefined()
    expect(screen.getByText(`likes ${blog.likes}`, { exact: false })).toBeDefined()
    expect(screen.getByText(blog.user.name, { exact: false })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'like' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  test('renders like button but not remove button for logged-in non-creator and calls like handler twice', async () => {
    const mockLikeHandler = vi.fn()
    const otherUser = { username: 'other', name: 'Other User' }

    render(
      <Blog
        blog={blog}
        currentUser={otherUser}
        handleLike={mockLikeHandler}
      />
    )

    const user = userEvent.setup()
    const likeButton = screen.getByRole('button', { name: 'like' })
    expect(likeButton).toBeDefined()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()

    await user.click(likeButton)
    await user.click(likeButton)

    expect(mockLikeHandler).toHaveBeenCalledTimes(2)
  })

  test('renders both like and remove buttons for the creator and calls delete handler', async () => {
    const mockDeleteHandler = vi.fn()
    const creator = { username: 'root', name: 'Superuser' }

    render(
      <Blog
        blog={blog}
        currentUser={creator}
        handleLike={vi.fn()}
        handleDelete={mockDeleteHandler}
      />
    )

    const user = userEvent.setup()
    expect(screen.getByRole('button', { name: 'like' })).toBeDefined()
    const removeButton = screen.getByRole('button', { name: 'remove' })
    expect(removeButton).toBeDefined()

    await user.click(removeButton)

    expect(mockDeleteHandler).toHaveBeenCalledTimes(1)
    expect(mockDeleteHandler).toHaveBeenCalledWith(blog)
  })
})
