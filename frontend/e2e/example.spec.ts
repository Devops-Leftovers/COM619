
import { test, expect } from '@playwright/test';

test.describe('RecipeHub Acceptance Tests', () => {

  // TEST 1: Homepage
  test('Homepage loads correctly', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByText('RecipeHub', { exact: true }).first()
    ).toBeVisible();

    await expect(
      page.getByRole('button', { name: 'Search' })
    ).toBeVisible();

    await expect(
      page.getByText('Log in', { exact: true }).first()
    ).toBeVisible();

    await expect(
      page.getByText('Join RecipeHub', { exact: true }).first()
    ).toBeVisible();
  });

  // TEST 2: Recipe search
  test('Recipe search returns matching results', async ({ page }) => {
    await page.goto('/');

    await page
      .getByPlaceholder('Search recipes, categories, or creators')
      .fill('pasta');

    await page.getByRole('button', { name: 'Search' }).click();

    await expect(
      page.getByText(/1 recipe found for/)
    ).toBeVisible();

    await expect(
      page.getByText('Creamy tomato rigatoni')
    ).toBeVisible();
  });

  // TEST 3: Recipe details
  test('Recipe details page opens', async ({ page }) => {
    await page.goto('/');

    await page
      .getByPlaceholder('Search recipes, categories, or creators')
      .fill('pasta');

    await page.getByRole('button', { name: 'Search' }).click();

    const recipe = page.getByText('Creamy tomato rigatoni');

    await expect(recipe).toBeVisible();

    await recipe.click();

    // Verify the selected recipe is still displayed
    await expect(
      page.getByText('Creamy tomato rigatoni').first()
    ).toBeVisible();
  });

  // TEST 4: Login page
  test('Login page renders correctly', async ({ page }) => {
    await page.goto('/');

    await page
      .getByText('Log in', { exact: true })
      .first()
      .click();

    // Verify a password field appears
    await expect(
      page.locator('input[type="password"]').first()
    ).toBeVisible();

    // Verify the user can enter an email address
    await expect(
      page.locator('input[type="email"]').first()
    ).toBeVisible();
  });

  // TEST 5: Registration page
  test('Registration page renders correctly', async ({ page }) => {
    await page.goto('/');

    await page
      .getByText('Join RecipeHub', { exact: true })
      .first()
      .click();

    // Verify registration fields appear
    await expect(
      page.locator('input[type="email"]').first()
    ).toBeVisible();

    await expect(
      page.locator('input[type="password"]').first()
    ).toBeVisible();
  });

});
