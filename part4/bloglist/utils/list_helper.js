const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  return blogs.reduce((favorite, blog) =>
    blog.likes > favorite.likes ? blog : favorite
  )
}

const mostBlogs = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const authorCounts = new Map()

  blogs.forEach((blog) => {
    authorCounts.set(blog.author, (authorCounts.get(blog.author) || 0) + 1)
  })

  let topAuthor = null
  let maxBlogs = 0

  authorCounts.forEach((count, author) => {
    if (count > maxBlogs) {
      topAuthor = author
      maxBlogs = count
    }
  })

  return {
    author: topAuthor,
    blogs: maxBlogs,
  }
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const authorLikes = new Map()

  blogs.forEach((blog) => {
    authorLikes.set(blog.author, (authorLikes.get(blog.author) || 0) + blog.likes)
  })

  let topAuthor = null
  let maxLikes = -Infinity

  authorLikes.forEach((likes, author) => {
    if (likes > maxLikes) {
      topAuthor = author
      maxLikes = likes
    }
  })

  return {
    author: topAuthor,
    likes: maxLikes,
  }
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}
