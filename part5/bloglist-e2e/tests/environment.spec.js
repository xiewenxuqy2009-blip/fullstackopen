const { test, expect } = require('@playwright/test')

test('frontend and test API are available', async ({ page }) => {
  const response = await page.goto('/')
  expect(response.ok()).toBeTruthy()
  await expect(page.locator('#root > *').first()).toBeVisible()
  const blogs = await page.request.get('/api/blogs')
  expect(blogs.status()).toBe(200)
  expect(Array.isArray(await blogs.json())).toBe(true)
  const reset = await page.request.fetch('/api/testing/reset', { method: 'OPTIONS' })
  expect(reset.headers().allow).toContain('POST')
})
