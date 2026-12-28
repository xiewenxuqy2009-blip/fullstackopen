import { useState, useEffect, useRef } from 'react'
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import Togglable from './components/Togglable'
import blogService from './services/blogs'
import loginService from './services/login'

const STORAGE_KEY = 'loggedBlogappUser'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const notificationTimerRef = useRef(null)
  const blogFormRef = useRef()
  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => {
      setBlogs(initialBlogs)
    })
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem(STORAGE_KEY)
    if (loggedUserJSON) {
      try {
        const parsedUser = JSON.parse(loggedUserJSON)
        setUser(parsedUser)
        blogService.setToken(parsedUser.token)
      } catch {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    }
  }, [])

  useEffect(() => {
    return () => {
      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current)
      }
    }
  }, [])

  const showNotification = (message, type = 'success') => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current)
    }
    setNotification({ message, type })
    notificationTimerRef.current = setTimeout(() => {
      setNotification(null)
      notificationTimerRef.current = null
    }, 5000)
  }

  const handleLogin = async ({ username, password }) => {
    try {
      const loggedInUser = await loginService.login({
        username,
        password,
      })
      const userData = {
        token: loggedInUser.token,
        username: loggedInUser.username,
        name: loggedInUser.name,
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
      blogService.setToken(userData.token)
      setUser(userData)
      navigate('/')
      return true
    } catch {
      showNotification('wrong username or password', 'error')
      return false
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem(STORAGE_KEY)
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const addBlog = async (blogObject) => {
    try {
      const createdBlog = await blogService.create(blogObject)
      const blogWithUser =
        createdBlog.user && typeof createdBlog.user === 'object'
          ? createdBlog
          : {
              ...createdBlog,
              user: {
                id: createdBlog.user,
                username: user.username,
                name: user.name,
              },
            }
      setBlogs((prevBlogs) => prevBlogs.concat(blogWithUser))
      blogFormRef.current.toggleVisibility()
      showNotification(
        `a new blog ${createdBlog.title} by ${createdBlog.author} added`,
        'success'
      )
      return true
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || 'failed to create blog'
      showNotification(errorMessage, 'error')
      return false
    }
  }

  const handleLike = async (blog) => {
    try {
      const updatedPayload = {
        user: blog.user?.id || blog.user,
        likes: blog.likes + 1,
        author: blog.author,
        title: blog.title,
        url: blog.url,
      }

      const updatedBlog = await blogService.update(blog.id, updatedPayload)
      const mergedBlog =
        updatedBlog.user && typeof updatedBlog.user === 'object'
          ? updatedBlog
          : { ...updatedBlog, user: blog.user }

      setBlogs((prevBlogs) =>
        prevBlogs.map((item) => (item.id === blog.id ? mergedBlog : item))
      )
    } catch {
      showNotification('failed to update likes', 'error')
    }
  }

  const handleDelete = async (blog) => {
    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}`
    )
    if (!confirmed) {
      return
    }

    try {
      await blogService.remove(blog.id)
      setBlogs((prevBlogs) =>
        prevBlogs.filter((item) => item.id !== blog.id)
      )
      showNotification(
        `removed blog ${blog.title} by ${blog.author}`,
        'success'
      )
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || 'failed to remove blog'
      showNotification(errorMessage, 'error')
    }
  }

  const sortedBlogs = [...blogs].sort((a, b) => (b.likes || 0) - (a.likes || 0))

  const navLinkStyle = {
    paddingRight: 10,
  }

  return (
    <div>
      <nav>
        <Link style={navLinkStyle} to="/">
          blogs
        </Link>
        {user ? (
          <span>
            {user.name || user.username} logged in{' '}
            <button type="button" onClick={handleLogout}>
              logout
            </button>
          </span>
        ) : (
          <Link style={navLinkStyle} to="/login">
            login
          </Link>
        )}
      </nav>

      <Notification notification={notification} />

      <Routes>
        <Route
          path="/"
          element={
            <div>
              <h2>blogs</h2>
              {user && (
                <Togglable buttonLabel="create new blog" ref={blogFormRef}>
                  <BlogForm createBlog={addBlog} />
                </Togglable>
              )}
              {sortedBlogs.map((blog) => (
                <Blog
                  key={blog.id}
                  blog={blog}
                  handleLike={handleLike}
                  handleDelete={handleDelete}
                  currentUser={user}
                />
              ))}
            </div>
          }
        />
        <Route
          path="/login"
          element={
            user ? (
              <Navigate replace to="/" />
            ) : (
              <LoginForm onLogin={handleLogin} />
            )
          }
        />
      </Routes>
    </div>
  )
}

export default App
