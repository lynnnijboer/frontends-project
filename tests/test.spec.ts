import { test, expect } from '@playwright/test';

test.describe('Metric Management', () => {
  let testMetricId: number;

  async function createTestMetric(page) {
    const addMetricCard = page.locator('.q-card', { hasText: 'Add New Metric' });
    await addMetricCard.click();

    await page.getByLabel('Select Metric Category').click();
    await page.getByRole('option', { name: 'Weight Loss' }).click();
    await page.getByLabel('Select Unit').click();
    await page.getByRole('option', { name: 'kg' }).click();
    await page.getByLabel('Starting kg').fill('85');
    await page.getByLabel('Metric goal in kg').fill('75');
    await page.getByLabel('Icon').click();
    await page.locator('.q-item').filter({ hasText: 'scale' }).click();
    await page.getByRole('button', { name: 'Save' }).click();

    await page.locator('.q-slide-item', { hasText: 'Weight Loss' }).first().click();
    testMetricId = parseInt(page.url().split('/').pop() || '0');
    await page.goBack();
  }

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should navigate to metric creation page', async ({ page }) => {
    const addMetricCard = page.locator('.q-card', {
      hasText: 'Add New Metric',
    });
    await addMetricCard.click();

    await expect(page).toHaveURL('http://localhost:9000/#/metric/new');
  });

  test('should create a new metric with valid data', async ({ page }) => {
    const addMetricCard = page.locator('.q-card', {
      hasText: 'Add New Metric',
    });
    await addMetricCard.click();

    await page.getByLabel('Select Metric Category').click();
    await page.getByRole('option', { name: 'Weight Loss' }).click();

    await page.getByLabel('Select Unit').click();
    await page.getByRole('option', { name: 'kg' }).click();

    await page.getByLabel('Starting kg').fill('85');
    await page.getByLabel('Metric goal in kg').fill('75');

    const iconSelector = page.getByLabel('Icon');
    await iconSelector.click();

    await page.locator('.q-item').filter({ hasText: 'scale' }).click();

    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page).toHaveURL('/#/');

    await page.locator('.q-card', { hasText: 'Weight Loss' }).first();
  });

  test('should validate required fields', async ({ page }) => {
    await page.locator('.q-card', { hasText: 'Add New Metric' }).click();
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText('Goal is required')).toBeVisible();
  });

  test('should edit metric details using edit button', async ({ page }) => {
    await createTestMetric(page);

    const metricCard = page.locator('.q-card', { hasText: 'Weight Loss' }).first();
    await metricCard.locator('button:has(i.material-icons:text("edit"))').click();

    await expect(page).toHaveURL(`/#/metric/${testMetricId}/edit`);

    await page.getByLabel('Metric goal in kg').fill('42');

    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page).toHaveURL('/#/');

    await metricCard.click();
    await expect(page).toHaveURL(`/#/metric/${testMetricId}`);

    const goalCard = page.locator('.q-card', { hasText: 'Goal' }).first();
    await expect(goalCard).toBeVisible();

    await expect(page.getByText('42', { exact: true })).toBeVisible();
  });

  test('should delete metric using delete button', async ({ page }) => {
    await createTestMetric(page);

    const metricCard = page.locator('.q-card', { hasText: 'Weight Loss' }).first();
    await metricCard.locator('button:has(i.material-icons:text("delete"))').click();

    const confirmDialog = page.locator('.q-card', {
      hasText: 'Are you sure you want to delete this metric?',
    });
    await expect(confirmDialog).toBeVisible();

    await confirmDialog.getByRole('button', { name: 'Delete' }).click();

    await expect(page.locator('.q-card', { hasText: 'Weight Loss' })).not.toBeVisible();
  });

  test('should show updated metric in the list view', async ({ page }) => {
    await createTestMetric(page);

    const metricCard = page.locator('.q-card', { hasText: 'Weight Loss' }).first();
    await metricCard.locator('button:has(i.material-icons:text("edit"))').click();

    await expect(page).toHaveURL(`/#/metric/${testMetricId}/edit`);

    await page.getByLabel('Select Metric Category').click();
    await page.getByRole('option', { name: 'Running' }).click();

    await page.getByLabel('Select Unit').click();
    await page.getByRole('option', { name: 'km' }).click();

    await page.getByLabel('Starting km').fill('0');
    await page.getByLabel('Metric goal in km').fill('100');

    const iconSelector = page.getByLabel('Icon');
    await iconSelector.click();

    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page).toHaveURL('/#/');

    const updatedMetricCard = page.locator('.q-card', { hasText: 'Running' }).first();
    await expect(updatedMetricCard).toBeVisible();
  });

  test('should persist created metric after browser reload', async ({ page }) => {
    await createTestMetric(page);

    const metricCard = page.locator('.q-card', { hasText: 'Weight Loss' }).first();
    await expect(metricCard).toBeVisible();

    await page.reload();

    await expect(page.locator('.q-card', { hasText: 'Weight Loss' }).first()).toBeVisible();
  });
});
