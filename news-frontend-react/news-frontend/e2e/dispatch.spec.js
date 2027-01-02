import { test, expect } from '@playwright/test';

test('Dispatch News homepage opens successfully', async ({ page }) => {

  // Mock the news API
  await page.route('**/api/articles?**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        articles: []
      })
    });
  });

  await page.goto('/');

  // Check website header
  await expect(
    page.getByRole('link', { name: 'Dispatch' })
  ).toBeVisible();

  // Check search box
  await expect(
    page.getByRole('searchbox', { name: 'Search stories' })
  ).toBeVisible();

  // Check homepage heading
  await expect(
    page.getByRole('link', { name: 'Top stories' })
  ).toBeVisible();
});