const blogsRouter = require('express').Router()
const Blog = require('../models/blog')

blogsRouter.get('/', async (request, response, next) => {
  try {
    const blogs = await Blog.find({})
    response.json(blogs)
  } catch (error) {
    next(error)
  }
})

blogsRouter.post('/', async (request, response, next) => {
  try {
    const blog = new Blog(request.body)
    const savedBlog = await blog.save()
    response.status(201).json(savedBlog)
  } catch (error) {
    next(error)
  }
})

blogsRouter.put('/:id', async (request, response, next) => {
  try {
    const { title, author, url, likes } = request.body
    const updatedFields = {}

    if (title !== undefined) {
      updatedFields.title = title
    }
    if (author !== undefined) {
      updatedFields.author = author
    }
    if (url !== undefined) {
      updatedFields.url = url
    }
    if (likes !== undefined) {
      updatedFields.likes = likes
    }

    const updatedBlog = await Blog.findByIdAndUpdate(
      request.params.id,
      updatedFields,
      { returnDocument: 'after', runValidators: true, context: 'query' }
    )

    if (!updatedBlog) {
      return response.status(404).end()
    }

    response.json(updatedBlog)
  } catch (error) {
    next(error)
  }
})

blogsRouter.delete('/:id', async (request, response, next) => {
  try {
    const deletedBlog = await Blog.findByIdAndDelete(request.params.id)
    if (!deletedBlog) {
      return response.status(404).end()
    }
    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

module.exports = blogsRouter
