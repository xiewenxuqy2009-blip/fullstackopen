const { test, expect, beforeEach, describe } = require('@playwright/test')

const loginWith = async (page, username, password) => {
  await page.getByRole('link', { name: 'login' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('link', { name: 'create new' }).click()
  await expect(page).toHaveURL(/\/create$/)
  await page.getByLabel(/title/i).fill(title)
  await page.getByLabel(/author/i).fill(author)
  await page.getByLabel(/url/i).fill(url)
  await page.getByRole('button', { name: 'create', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.locator('.blog').filter({ hasText: `${title} ${author}` }).waitFor()
}

const likeBlog = async (page, title, author, times) => {
  const blogItem = page
    .locator('.blog')
    .filter({ hasText: `${title} ${author}` })

  await blogItem.getByRole('link', { name: `${title} ${author}` }).click()
  await expect(page).toHaveURL(/\/blogs\//)

  for (let i = 1; i <= times; i += 1) {
    await page.getByRole('button', { name: 'like' }).click()
    await expect(page.getByText(`likes ${i}`)).toBeVisible()
  }

  await page.getByRole('link', { name: 'blogs', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
}

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    const resetRes = await request.post('/api/testing/reset')
    expect(resetRes.ok()).toBeTruthy()

    const aliceRes = await request.post('/api/users', {
      data: {
        name: 'Alice',
        username: 'alice',
        password: 'alice123',
      },
    })
    expect(aliceRes.ok()).toBeTruthy()

    const bobRes = await request.post('/api/users', {
      data: {
        name: 'Bob',
        username: 'bob',
        password: 'bob123',
      },
    })
    expect(bobRes.ok()).toBeTruthy()

    await page.goto('/')
  })

  test('front page shows blogs list and login link, and login page shows login form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'blogs' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'login' })).toBeVisible()

    await page.getByRole('link', { name: 'login' }).click()
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByText('Log in to application')).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials and redirects to home, and logout works', async ({ page }) => {
      await loginWith(page, 'alice', 'alice123')

      await expect(page).toHaveURL(/\/$/)
      await expect(page.getByText('Alice logged in')).toBeVisible()

      await page.getByRole('button', { name: 'logout' }).click()
      await expect(page).toHaveURL(/\/$/)
      await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'alice', 'wrongpassword')

      const errorDiv = page.locator('.error')
      await expect(errorDiv).toContainText('wrong username or password')
      await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')
      await expect(page.getByText('Alice logged in')).not.toBeVisible()
    })
  })

  describe('Unauthenticated user', () => {
    test('can view a single blog without like or remove buttons', async ({ page }) => {
      await loginWith(page, 'alice', 'alice123')
      await createBlog(
        page,
        'Public Blog',
        'Alice',
        'https://example.com/public'
      )
      await page.getByRole('button', { name: 'logout' }).click()
      await expect(page.getByRole('link', { name: 'login' })).toBeVisible()

      await page.getByRole('link', { name: 'Public Blog Alice' }).click()
      await expect(page).toHaveURL(/\/blogs\//)
      await expect(page.getByText('https://example.com/public')).toBeVisible()
      await expect(page.getByText('likes 0')).toBeVisible()
      await expect(page.getByRole('button', { name: 'like' })).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'remove' })).toHaveCount(0)
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'alice', 'alice123')
      await expect(page.getByText('Alice logged in')).toBeVisible()
    })

    test('a new blog can be created via /create and redirects to blog list', async ({ page }) => {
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

    test('a blog can be liked on its single blog view', async ({ page }) => {
      await createBlog(
        page,
        'Blog To Like',
        'Alice',
        'https://example.com/like'
      )

      await page.getByRole('link', { name: 'Blog To Like Alice' }).click()
      await expect(page).toHaveURL(/\/blogs\//)
      await expect(page.getByText('likes 0')).toBeVisible()

      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('the creator can delete a blog and is redirected to blog list', async ({ page }) => {
      await createBlog(
        page,
        'Blog To Delete',
        'Alice',
        'https://example.com/delete'
      )

      await page.getByRole('link', { name: 'Blog To Delete Alice' }).click()
      await expect(page).toHaveURL(/\/blogs\//)

      page.once('dialog', async (dialog) => {
        await dialog.accept()
      })

      await page.getByRole('button', { name: 'remove' }).click()
      await expect(page).toHaveURL(/\/$/)

      const blogItem = page
        .locator('.blog')
        .filter({ hasText: 'Blog To Delete Alice' })
      await expect(blogItem).toHaveCount(0)
    })

    test('only the creator sees the remove button while another user sees only like', async ({ page }) => {
      await createBlog(
        page,
        'Alice Private Blog',
        'Alice',
        'https://example.com/alice'
      )

      await page.getByRole('link', { name: 'Alice Private Blog Alice' }).click()
      await expect(page).toHaveURL(/\/blogs\//)
      await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'remove' })).toBeVisible()

      await page.getByRole('button', { name: 'logout' }).click()
      await expect(page.getByRole('link', { name: 'login' })).toBeVisible()

      await loginWith(page, 'bob', 'bob123')
      await expect(page.getByText('Bob logged in')).toBeVisible()

      await page.getByRole('link', { name: 'Alice Private Blog Alice' }).click()
      await expect(page).toHaveURL(/\/blogs\//)
      await expect(page.getByRole('button', { name: 'like' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'remove' })).toHaveCount(0)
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
