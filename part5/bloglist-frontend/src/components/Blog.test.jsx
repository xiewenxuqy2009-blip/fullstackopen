import { describe, test, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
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

  test('renders title and author, but does not render url or likes by default', () => {
    render(<Blog blog={blog} />)

    expect(screen.getByText(blog.title, { exact: false })).toBeDefined()
    expect(screen.getByText(blog.author, { exact: false })).toBeDefined()
    expect(screen.queryByText(blog.url, { exact: false })).toBeNull()
    expect(screen.queryByText('likes', { exact: false })).toBeNull()
    expect(screen.queryByText(String(blog.likes), { exact: false })).toBeNull()
  })
})
