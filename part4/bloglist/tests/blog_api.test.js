const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

const initialBlogs = [
  {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7,
  },
  {
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
    likes: 5,
  },
]

let authToken = null
let testUser = null

beforeEach(async () => {
  await User.init()
  await User.deleteMany({})
  await Blog.deleteMany({})

  const passwordHash = await bcrypt.hash('sekret', 10)
  testUser = new User({
    username: 'root',
    name: 'Superuser',
    passwordHash,
  })
  await testUser.save()

  const blogObjects = initialBlogs.map(
    (blog) => new Blog({ ...blog, user: testUser._id })
  )
  const savedBlogs = await Blog.insertMany(blogObjects)
  testUser.blogs = savedBlogs.map((blog) => blog._id)
  await testUser.save()

  const loginResponse = await api
    .post('/api/login')
    .send({ username: 'root', password: 'sekret' })

  authToken = loginResponse.body.token
})

describe('GET /api/blogs', () => {
  test('blogs are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')

    assert.strictEqual(response.body.length, initialBlogs.length)
  })

  test('unique identifier property of blog posts is named id', async () => {
    const response = await api.get('/api/blogs')

    response.body.forEach((blog) => {
      assert.ok(blog.id)
      assert.strictEqual(blog._id, undefined)
      assert.strictEqual(blog.__v, undefined)
    })
  })

  test('blogs include populated creator info without passwordHash', async () => {
    const response = await api.get('/api/blogs')

    response.body.forEach((blog) => {
      assert.strictEqual(blog.user.username, testUser.username)
      assert.strictEqual(blog.user.name, testUser.name)
      assert.strictEqual(blog.user.id, testUser.id)
      assert.strictEqual(blog.user.passwordHash, undefined)
    })
  })
})

describe('POST /api/blogs', () => {
  test('a valid blog can be added with a valid token', async () => {
    const blogsAtStart = await Blog.find({})

    const newBlog = {
      title: 'Learning JavaScript',
      author: 'Alex',
      url: 'https://example.com/javascript',
      likes: 10,
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${authToken}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.user.toString(), testUser.id)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length + 1)

    const titles = blogsAtEnd.map((blog) => blog.title)
    assert.ok(titles.includes('Learning JavaScript'))
  })

  test('if likes property is missing, it defaults to 0', async () => {
    const newBlog = {
      title: 'Learning Express',
      author: 'Alex',
      url: 'https://example.com/express',
    }

    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${authToken}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.likes, 0)
  })

  test('blog without title is not added and returns 400', async () => {
    const newBlog = {
      author: 'Alex',
      url: 'https://example.com/no-title',
      likes: 3,
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${authToken}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
  })

  test('blog without url is not added and returns 400', async () => {
    const newBlog = {
      title: 'Blog without URL',
      author: 'Alex',
      likes: 3,
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${authToken}`)
      .send(newBlog)
      .expect(400)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
  })

  test('fails with status code 401 if token is missing', async () => {
    const newBlog = {
      title: 'Unauthorized Blog',
      author: 'Alex',
      url: 'https://example.com/unauth',
      likes: 1,
    }

    await api
      .post('/api/blogs')
      .send(newBlog)
      .expect(401)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
  })

  test('fails with status code 401 if token is invalid', async () => {
    const newBlog = {
      title: 'Invalid Token Blog',
      author: 'Alex',
      url: 'https://example.com/invalid-token',
      likes: 1,
    }

    await api
      .post('/api/blogs')
      .set('Authorization', 'Bearer invalidtoken')
      .send(newBlog)
      .expect(401)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length)
  })
})

describe('PUT /api/blogs/:id', () => {
  test('succeeds in updating likes of an existing blog', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToUpdate = blogsAtStart[0]
    const updatedLikes = blogToUpdate.likes + 10

    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send({ likes: updatedLikes })
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(response.body.likes, updatedLikes)

    const blogInDb = await Blog.findById(blogToUpdate.id)
    assert.strictEqual(blogInDb.likes, updatedLikes)
  })

  test('fails with status code 404 if blog does not exist', async () => {
    const validNonexistingId = new mongoose.Types.ObjectId().toString()

    await api
      .put(`/api/blogs/${validNonexistingId}`)
      .send({ likes: 15 })
      .expect(404)
  })

  test('fails with status code 400 if id is invalid', async () => {
    await api
      .put('/api/blogs/invalid-id')
      .send({ likes: 15 })
      .expect(400)
  })
})

describe('DELETE /api/blogs/:id', () => {
  test('succeeds with status code 204 if id is valid and requested by creator', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(204)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1)

    const ids = blogsAtEnd.map((blog) => blog.id)
    assert.ok(!ids.includes(blogToDelete.id))

    const updatedUser = await User.findById(testUser._id)
    const userBlogIds = updatedUser.blogs.map((id) => id.toString())
    assert.ok(!userBlogIds.includes(blogToDelete.id))
  })

  test('fails with status code 403 if requested by another user', async () => {
    const passwordHash = await bcrypt.hash('otherpass', 10)
    const otherUser = new User({
      username: 'other',
      name: 'Other User',
      passwordHash,
    })
    await otherUser.save()

    const loginResponse = await api
      .post('/api/login')
      .send({ username: 'other', password: 'otherpass' })
    const otherToken = loginResponse.body.token

    const blogsAtStart = await Blog.find({})
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(403)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length)
  })

  test('fails with status code 401 if token is missing', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .expect(401)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length)
  })

  test('fails with status code 401 if token is invalid', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', 'Bearer invalidtoken')
      .expect(401)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length)
  })

  test('fails with status code 404 if blog does not exist', async () => {
    const validNonexistingId = new mongoose.Types.ObjectId().toString()

    await api
      .delete(`/api/blogs/${validNonexistingId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(404)
  })

  test('fails with status code 400 if id is invalid', async () => {
    await api
      .delete('/api/blogs/invalid-id')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(400)
  })
})

after(async () => {
  await mongoose.connection.close()
})
