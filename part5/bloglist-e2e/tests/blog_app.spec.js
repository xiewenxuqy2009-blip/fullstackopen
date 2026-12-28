const { test, expect, beforeEach, describe } = require('@playwright/test')

const loginWith = async (page, username, password) => {
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('button', { name: 'create new blog' }).click()
  await page.getByLabel(/title/i).fill(title)
  await page.getByLabel(/author/i).fill(author)
  await page.getByLabel(/url/i).fill(url)
  await page.getByRole('button', { name: 'create', exact: true }).click()
  await page.locator('.blog').filter({ hasText: `${title} ${author}` }).waitFor()
}

const likeBlog = async (page, title, author, times) => {
  const blogItem = page
    .locator('.blog')
    .filter({ hasText: `${title} ${author}` })

  await blogItem.getByRole('button', { name: 'view' }).click()

  for (let i = 1; i <= times; i += 1) {
    await blogItem.getByRole('button', { name: 'like' }).click()
    await expect(blogItem.getByText(`likes ${i}`)).toBeVisible()
  }
}

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset')
    await request.post('/api/users', {
      data: {
        name: 'Alice',
        username: 'alice',
        password: 'alice123',
      },
    })
    await request.post('/api/users', {
      data: {
        name: 'Bob',
        username: 'bob',
        password: 'bob123',
      },
    })

    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('Log in to application')).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'alice', 'alice123')

      await expect(page.getByText('Alice logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'alice', 'wrongpassword')

      const errorDiv = page.locator('.error')
      await expect(errorDiv).toContainText('wrong username or password')
      await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')
      await expect(page.getByText('Alice logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'alice', 'alice123')
      await expect(page.getByText('Alice logged in')).toBeVisible()
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(
        page,
        'Playwright Testing Guide',
        'Alice',
        'https://example.com/playwright'
      )

      const blogItem = page
        .locator('.blog')
        .filter({ hasText: 'Playwright Testing Guide Alice' })
      await expect(blogItem).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(
        page,
        'Blog To Like',
        'Alice',
        'https://example.com/like'
      )

      const blogItem = page
        .locator('.blog')
        .filter({ hasText: 'Blog To Like Alice' })

      await blogItem.getByRole('button', { name: 'view' }).click()
      await expect(blogItem.getByText('likes 0')).toBeVisible()

      await blogItem.getByRole('button', { name: 'like' }).click()
      await expect(blogItem.getByText('likes 1')).toBeVisible()
    })

    test('the creator can delete a blog', async ({ page }) => {
      await createBlog(
        page,
        'Blog To Delete',
        'Alice',
        'https://example.com/delete'
      )

      const blogItem = page
        .locator('.blog')
        .filter({ hasText: 'Blog To Delete Alice' })

      await blogItem.getByRole('button', { name: 'view' }).click()

      page.once('dialog', async (dialog) => {
        await dialog.accept()
      })

      await blogItem.getByRole('button', { name: 'remove' }).click()

      await expect(blogItem).toHaveCount(0)
    })

    test('only the creator sees the remove button', async ({ page }) => {
      await createBlog(
        page,
        'Alice Private Blog',
        'Alice',
        'https://example.com/alice'
      )

      const blogItem = page
        .locator('.blog')
        .filter({ hasText: 'Alice Private Blog Alice' })

      await blogItem.getByRole('button', { name: 'view' }).click()
      await expect(blogItem.getByRole('button', { name: 'remove' })).toBeVisible()

      await page.getByRole('button', { name: 'logout' }).click()
      await expect(page.getByText('Log in to application')).toBeVisible()

      await loginWith(page, 'bob', 'bob123')
      await expect(page.getByText('Bob logged in')).toBeVisible()

      const blogForBob = page
        .locator('.blog')
        .filter({ hasText: 'Alice Private Blog Alice' })
      await blogForBob.getByRole('button', { name: 'view' }).click()
      await expect(blogForBob.getByRole('button', { name: 'remove' })).toHaveCount(0)
    })

    test('blogs are arranged in the order according to the likes', async ({ page }) => {
      await createBlog(page, 'Blog A', 'Alice', 'https://example.com/a')
      await createBlog(page, 'Blog B', 'Bob', 'https://example.com/b')
      await createBlog(page, 'Blog C', 'Charlie', 'https://example.com/c')

      await likeBlog(page, 'Blog A', 'Alice', 1)
      await likeBlog(page, 'Blog B', 'Bob', 3)
      await likeBlog(page, 'Blog C', 'Charlie', 2)

      const blogs = page.locator('.blog')
      await expect(blogs).toHaveCount(3)
      await expect(blogs.nth(0)).toContainText('Blog B Bob')
      await expect(blogs.nth(1)).toContainText('Blog C Charlie')
      await expect(blogs.nth(2)).toContainText('Blog A Alice')
    })
  })
})
