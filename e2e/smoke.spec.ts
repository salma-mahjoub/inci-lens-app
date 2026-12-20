import { expect, test } from '@playwright/test'
import path from 'node:path'

const photo = path.join(import.meta.dirname, 'fixtures', 'label.jpg')

test('a photo gives a result that survives a language change, and Back returns home', async ({
  page,
}) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: /Understand what is in your hair product/ }),
  ).toBeVisible()

  await page.getByTestId('file-gallery').setInputFiles(photo)
  await expect(page.getByText('Analysing your photo')).toBeVisible()
  await expect(page.getByText('4 ingredients recognised')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'AQUA' })).toBeVisible()

  await page.getByRole('button', { name: 'Français' }).click()
  await expect(page.getByText('4 ingrédients reconnus')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'AQUA' })).toBeVisible()
  await expect(page.getByText('dissout les autres ingrédients')).toBeVisible()

  await page.goBack()
  await expect(page.getByRole('heading', { name: /Comprends ce que contient/ })).toBeVisible()
})

test('a busy service shows the busy screen and offers to try again', async ({ page }) => {
  await page.goto('/?mock=busy')
  await page.getByTestId('file-gallery').setInputFiles(photo)
  await expect(page.getByText('The service is busy')).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(
    page.getByRole('heading', { name: /Understand what is in your hair product/ }),
  ).toBeVisible()
})

test('a photo without a list shows the tips', async ({ page }) => {
  await page.goto('/?mock=empty')
  await page.getByTestId('file-gallery').setInputFiles(photo)
  await expect(page.getByText('No ingredient list found')).toBeVisible()
})

test('the daily limit shows its own message', async ({ page }) => {
  await page.goto('/?mock=limit')
  await page.getByTestId('file-gallery').setInputFiles(photo)
  await expect(page.getByText('Daily limit reached')).toBeVisible()
})
