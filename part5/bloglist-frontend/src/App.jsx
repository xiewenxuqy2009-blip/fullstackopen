import { useState, useEffect, useRef } from 'react'
import { Routes, Route, Navigate, useNavigate, useMatch } from 'react-router-dom'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import {
  GlobalStyle,
  PageContainer,
  MainContent,
  NavBar,
  NavLinks,
  NavLink,
  NavUserArea,
  NavUserText,
  SecondaryButton,
  SectionTitle,
  BlogList,
  BlogListItem,
  BlogItemLink,
  LikesBadge,
  BackLink,
  EmptyState,
} from './components/StyledUI'
import blogService from './services/blogs'
import loginService from './services/login'

const STORAGE_KEY = 'loggedBlogappUser'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const notificationTimerRef = useRef(null)
  const navigate = useNavigate()
  const match = useMatch('/blogs/:id')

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
      showNotification(
        `a new blog ${createdBlog.title} by ${createdBlog.author} added`,
        'success'
      )
      navigate('/')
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
      navigate('/')
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || 'failed to remove blog'
      showNotification(errorMessage, 'error')
    }
  }

  const sortedBlogs = [...blogs].sort((a, b) => (b.likes || 0) - (a.likes || 0))
  const matchedBlog = match
    ? blogs.find((blog) => blog.id === match.params.id)
    : null

  return (
    <>
      <GlobalStyle />
      <PageContainer>
        <NavBar>
          <NavLinks>
            <NavLink to="/">blogs</NavLink>
            {user && <NavLink to="/create">create new</NavLink>}
          </NavLinks>
          <NavUserArea>
            {user ? (
              <>
                <NavUserText>{user.name || user.username} logged in</NavUserText>
                <SecondaryButton type="button" onClick={handleLogout}>
                  logout
                </SecondaryButton>
              </>
            ) : (
              <NavLink to="/login">login</NavLink>
            )}
          </NavUserArea>
        </NavBar>

        <Notification notification={notification} />

        <MainContent>
          <Routes>
            <Route
              path="/"
              element={
                <div>
                  <SectionTitle>blogs</SectionTitle>
                  {sortedBlogs.length === 0 ? (
                    <EmptyState>No blogs yet.</EmptyState>
                  ) : (
                    <BlogList>
                      {sortedBlogs.map((blog) => (
                        <BlogListItem key={blog.id} className="blog">
                          <BlogItemLink to={`/blogs/${blog.id}`}>
                            {blog.title} {blog.author}
                          </BlogItemLink>
                          <LikesBadge>{blog.likes} likes</LikesBadge>
                        </BlogListItem>
                      ))}
                    </BlogList>
                  )}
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
            <Route
              path="/create"
              element={
                user ? (
                  <BlogForm createBlog={addBlog} />
                ) : (
                  <Navigate replace to="/login" />
                )
              }
            />
            <Route
              path="/blogs/:id"
              element={
                <div>
                  <BackLink to="/">back to blogs</BackLink>
                  <Blog
                    blog={matchedBlog}
                    handleLike={handleLike}
                    handleDelete={handleDelete}
                    currentUser={user}
                  />
                </div>
              }
            />
          </Routes>
        </MainContent>
      </PageContainer>
    </>
  )
}

export default App
