
import { test, expect } from "@playwright/test"

const mockRecipes = [
  {
    id: 1,
    title: "Creamy tomato rigatoni",
    description: "Creamy tomato pasta",
    cookingTimeMinutes: 35,
    servings: 4,
    photoUrl: null,
    authorName: "Maya Chen",
  },
  {
    id: 2,
    title: "Golden lentil soup",
    description: "A warming lentil soup",
    cookingTimeMinutes: 45,
    servings: 4,
    photoUrl: null,
    authorName: "Sam Okafor",
  },
  {
    id: 3,
    title: "Herby tomato panzanella",
    description: "A fresh tomato salad",
    cookingTimeMinutes: 20,
    servings: 2,
    photoUrl: null,
    authorName: "Leah Martin",
  },
  {
    id: 4,
    title: "Sunday sharing table",
    description: "A family-style meal",
    cookingTimeMinutes: 60,
    servings: 6,
    photoUrl: null,
    authorName: "Jamie Liu",
  },
  {
    id: 5,
    title: "Garden crunch salad",
    description: "A crunchy salad",
    cookingTimeMinutes: 15,
    servings: 2,
    photoUrl: null,
    authorName: "Priya Shah",
  },
  {
    id: 6,
    title: "Roasted harvest bowl",
    description: "A roasted vegetable bowl",
    cookingTimeMinutes: 40,
    servings: 2,
    photoUrl: null,
    authorName: "Noah Williams",
  },
]

test.beforeEach(async ({ page }) => {
  await page.route("**/api/recipes", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: mockRecipes,
        page: 1,
        pageSize: 10,
        totalCount: mockRecipes.length,
      }),
    })
  })

  await page.route("**/api/recipes/*", async (route) => {
    const id = Number(route.request().url().split("/").pop())
    const recipe = mockRecipes.find((item) => item.id === id)

    if (!recipe) {
      await route.fulfill({
        status: 404,
        contentType: "application/json",
        body: JSON.stringify({ error: "Recipe not found" }),
      })
      return
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ...recipe,
        isPublic: true,
        authorId: "test-author",
        createdAt: "2026-01-01T00:00:00Z",
        ingredients: [
          {
            name: "Tomatoes",
            amount: 200,
            unit: "g",
          },
          {
            name: "Olive oil",
            amount: 2,
            unit: "tbsp",
          },
        ],
        steps: [
          {
            stepNumber: 1,
            instruction: "Prepare the ingredients.",
          },
          {
            stepNumber: 2,
            instruction: "Cook and serve.",
          },
        ],
      }),
    })
  })
})

test.describe("RecipeHub Acceptance Tests", () => {
  test("Homepage loads correctly", async ({ page }) => {
    await page.goto("/")

    await expect(
      page.getByText("RecipeHub", { exact: true }).first(),
    ).toBeVisible()

    await expect(
      page.getByRole("button", { name: "Search" }),
    ).toBeVisible()

    await expect(
      page.getByText("Log in", { exact: true }).first(),
    ).toBeVisible()

    await expect(
      page.getByText("Join RecipeHub", { exact: true }).first(),
    ).toBeVisible()
  })

  test("Recipe search returns matching results", async ({ page }) => {
    await page.goto("/")

    await expect(
      page.getByRole("button", {
        name: "Open Creamy tomato rigatoni",
      }),
    ).toBeVisible()

    await page
      .getByPlaceholder("Search recipes, categories, or creators")
      .fill("pasta")

    await page.getByRole("button", { name: "Search" }).click()

    await expect(
      page.getByText(/1 recipe found for/),
    ).toBeVisible()

    await expect(
      page.getByText("Creamy tomato rigatoni"),
    ).toBeVisible()
  })

  test("Recipe details page opens", async ({ page }) => {
    await page.goto("/")

    await expect(
      page.getByRole("button", {
        name: "Open Creamy tomato rigatoni",
      }),
    ).toBeVisible()

    await page
      .getByPlaceholder("Search recipes, categories, or creators")
      .fill("pasta")

    await page.getByRole("button", { name: "Search" }).click()

    const recipe = page.getByText("Creamy tomato rigatoni")

    await expect(recipe).toBeVisible()

    await recipe.click()

    await expect(
      page.getByText("Creamy tomato rigatoni").first(),
    ).toBeVisible()
  })

  test("Login page renders correctly", async ({ page }) => {
    await page.goto("/")

    await page
      .getByText("Log in", { exact: true })
      .first()
      .click()

    await expect(
      page.locator('input[type="password"]').first(),
    ).toBeVisible()

    await expect(
      page.locator('input[type="email"]').first(),
    ).toBeVisible()
  })

  test("Registration page renders correctly", async ({ page }) => {
    await page.goto("/")

    await page
      .getByText("Join RecipeHub", { exact: true })
      .first()
      .click()

    await expect(
      page.locator('input[type="email"]').first(),
    ).toBeVisible()

    await expect(
      page.locator('input[type="password"]').first(),
    ).toBeVisible()
  })
})
