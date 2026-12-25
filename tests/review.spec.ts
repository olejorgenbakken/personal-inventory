import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page: page as never }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(results.violations).toEqual([])
}

test('login screen is accessible and sends magic link', async ({ page }) => {
  await page.route('**/auth/v1/otp**', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Gå gjennom innboksen.' })).toBeVisible()
  await expectNoAxeViolations(page)
  await page.getByLabel('E-postadresse').fill('ole@example.no')
  await page.getByRole('button', { name: 'Send innloggingslenke' }).click()
  await expect(page.getByRole('status')).toContainText('Innloggingslenke sendt')
})

test('queue flow: filter, open item, approve', async ({ page }) => {
  const item = { inbox_id: '00000000-0000-4000-8000-000000000001', sender: 'fly@example.no', subject: 'Bookingbekreftelse', received_at: '2026-12-20T10:00:00Z', classification: 'travel', confidence: 0.9, rationale: 'Booking', decision: null, approved_type: null }
  let decided = false
  await page.addInitScript(() => {
    const exp = Math.floor(Date.now() / 1000) + 3600
    localStorage.setItem('sb-example-auth-token', JSON.stringify({
      access_token: 'test', refresh_token: 'test', expires_at: exp, expires_in: 3600, token_type: 'bearer',
      user: { id: 'u1', email: 'olejorgenbakken@gmail.com', aud: 'authenticated', role: 'authenticated' },
    }))
  })
  await page.route('**/auth/v1/user**', route => route.fulfill({ json: { id: 'u1', email: 'olejorgenbakken@gmail.com', aud: 'authenticated', role: 'authenticated' } }))
  await page.route('**/rest/v1/rpc/review_gmail_queue**', route => route.fulfill({ json: decided ? [] : [item] }))
  await page.route('**/rest/v1/rpc/decide_gmail_review**', route => { decided = true; return route.fulfill({ json: [{ ...item, decision: 'approved', approved_type: 'travel' }] }) })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Gmail-gjennomgang' })).toBeVisible()
  await expectNoAxeViolations(page)
  await page.getByRole('button', { name: /Bookingbekreftelse/ }).click()
  await expect(page.getByRole('dialog', { name: 'Vurder e-post' })).toBeVisible()
  await page.getByRole('button', { name: 'Godkjenn' }).click()
  await expect(page.getByText('Ingen treff')).toBeVisible()
})
