const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')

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

beforeEach(async () => {
  await Blog.deleteMany({})
  await Blog.insertMany(initialBlogs)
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
})

describe('POST /api/blogs', () => {
  test('a valid blog can be added', async () => {
    const blogsAtStart = await Blog.find({})

    const newBlog = {
      title: 'Learning JavaScript',
      author: 'Alex',
      url: 'https://example.com/javascript',
      likes: 10,
    }

    await api
      .post('/api/blogs')
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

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
      .send(newBlog)
      .expect(400)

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
  test('succeeds with status code 204 if id is valid', async () => {
    const blogsAtStart = await Blog.find({})
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .expect(204)

    const blogsAtEnd = await Blog.find({})
    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1)

    const ids = blogsAtEnd.map((blog) => blog.id)
    assert.ok(!ids.includes(blogToDelete.id))
  })

  test('fails with status code 404 if blog does not exist', async () => {
    const validNonexistingId = new mongoose.Types.ObjectId().toString()

    await api
      .delete(`/api/blogs/${validNonexistingId}`)
      .expect(404)
  })

  test('fails with status code 400 if id is invalid', async () => {
    await api
      .delete('/api/blogs/invalid-id')
      .expect(400)
  })
})

after(async () => {
  await mongoose.connection.close()
})
