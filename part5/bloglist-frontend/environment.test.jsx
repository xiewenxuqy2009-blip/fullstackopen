import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

test('React renders interactive DOM elements', async () => {
  const user = userEvent.setup()
  render(<input type="checkbox" aria-label="Smoke test" />)
  const checkbox = screen.getByRole('checkbox')
  await user.click(checkbox)
  expect(checkbox).toBeChecked()
})
