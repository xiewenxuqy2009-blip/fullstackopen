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

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset')
    await request.post('/api/users', {
      data: {
        name: 'Alex Test',
        username: 'alex',
        password: 'password123',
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
      await loginWith(page, 'alex', 'password123')

      await expect(page.getByText('Alex Test logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'alex', 'wrongpassword')

      const errorDiv = page.locator('.error')
      await expect(errorDiv).toContainText('wrong username or password')
      await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')
      await expect(page.getByText('Alex Test logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'alex', 'password123')
      await expect(page.getByText('Alex Test logged in')).toBeVisible()
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(
        page,
        'Playwright Testing Guide',
        'Alex',
        'https://example.com/playwright'
      )

      const blogItem = page
        .locator('.blog')
        .filter({ hasText: 'Playwright Testing Guide Alex' })
      await expect(blogItem).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(
        page,
        'Blog To Like',
        'Alex',
        'https://example.com/like'
      )

      const blogItem = page
        .locator('.blog')
        .filter({ hasText: 'Blog To Like Alex' })

      await blogItem.getByRole('button', { name: 'view' }).click()
      await expect(blogItem.getByText('likes 0')).toBeVisible()

      await blogItem.getByRole('button', { name: 'like' }).click()
      await expect(blogItem.getByText('likes 1')).toBeVisible()
    })

    test('the creator can delete a blog', async ({ page }) => {
      await createBlog(
        page,
        'Blog To Delete',
        'Alex',
        'https://example.com/delete'
      )

      const blogItem = page
        .locator('.blog')
        .filter({ hasText: 'Blog To Delete Alex' })

      await blogItem.getByRole('button', { name: 'view' }).click()

      page.once('dialog', async (dialog) => {
        await dialog.accept()
      })

      await blogItem.getByRole('button', { name: 'remove' }).click()

      await expect(blogItem).toHaveCount(0)
    })
  })
})
