import { test, expect } from "@playwright/test"
import { randomUUID } from "node:crypto"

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
  await page.route(
    (url) => url.pathname === "/api/recipes",
    async (route) => {
      const query = new URL(route.request().url()).searchParams
      const search = query.get("search")?.toLowerCase() ?? ""
      const page = Number(query.get("page") ?? "1")
      const pageSize = 3
      const matches = mockRecipes.filter((recipe) =>
        [recipe.title, recipe.description, recipe.authorName].some((value) =>
          value.toLowerCase().includes(search),
        ),
      )
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          items: matches.slice((page - 1) * pageSize, page * pageSize),
          page,
          pageSize,
          totalCount: matches.length,
        }),
      })
    },
  )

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

    await expect(page.getByText("RecipeHub", { exact: true }).first()).toBeVisible()

    await expect(page.getByRole("button", { name: "Search" })).toBeVisible()

    await expect(page.getByText("Log in", { exact: true }).first()).toBeVisible()

    await expect(page.getByText("Join RecipeHub", { exact: true }).first()).toBeVisible()
  })

  test("Recipe search returns matching results", async ({ page }) => {
    await page.goto("/")

    await expect(
      page.getByRole("button", {
        name: "Open Creamy tomato rigatoni",
      }),
    ).toBeVisible()

    await page.getByRole("textbox", { name: "Search recipes" }).fill("pasta")

    await page.getByRole("button", { name: "Search" }).click()

    await expect(page.getByText(/1 recipe found for/)).toBeVisible()

    await expect(page.getByText("Creamy tomato rigatoni")).toBeVisible()
  })

  test("Recipe details page opens", async ({ page }) => {
    await page.goto("/")

    await expect(
      page.getByRole("button", {
        name: "Open Creamy tomato rigatoni",
      }),
    ).toBeVisible()

    await page.getByRole("textbox", { name: "Search recipes" }).fill("pasta")

    await page.getByRole("button", { name: "Search" }).click()

    const recipe = page.getByText("Creamy tomato rigatoni")

    await expect(recipe).toBeVisible()

    await recipe.click()

    await expect(page.getByText("Creamy tomato rigatoni").first()).toBeVisible()
  })

  test("Login verifies the profile and saves favourites across a reload", async ({ page }) => {
    const token = randomUUID()
    const profile = {
      id: "browser-test-user",
      displayName: "Riley Morgan",
      email: "riley@example.test",
      bio: "I enjoy baking.",
      darkMode: false,
      units: "metric",
    }
    let attempts = 0
    await page.route("**/api/auth/login", async (route) => {
      expect(route.request().method()).toBe("POST")
      attempts += 1
      if (attempts === 1) {
        await route.fulfill({ status: 401 })
        return
      }
      await route.fulfill({
        json: {
          token,
          expiresAt: new Date(Date.now() + 60_000).toISOString(),
          userId: profile.id,
          displayName: profile.displayName,
          email: profile.email,
        },
      })
    })
    await page.route("**/api/auth/me", async (route) => {
      const authenticated = route.request().headers().authorization === `Bearer ${token}`
      await route.fulfill(authenticated ? { json: profile } : { status: 401 })
    })
    await page.route("**/api/recipes/mine", async (route) => {
      expect(route.request().headers().authorization).toBe(`Bearer ${token}`)
      await route.fulfill({ json: [] })
    })
    let saved = false
    await page.route("**/api/favourites", async (route) => {
      expect(route.request().headers().authorization).toBe(`Bearer ${token}`)
      await route.fulfill({ json: saved ? [{ ...mockRecipes[0], likeCount: 1 }] : [] })
    })
    await page.route("**/api/recipes/1/favourite", async (route) => {
      expect(route.request().headers().authorization).toBe(`Bearer ${token}`)
      const method = route.request().method()
      expect(method).toBe(saved ? "DELETE" : "POST")
      saved = method === "POST"
      await route.fulfill({ status: 204 })
    })
    await page.goto("/")

    const login = page.getByRole("button", { name: "Log in", exact: true })
    await login.click()
    await page.getByLabel("Email", { exact: true }).fill(profile.email)
    await page.getByLabel("Password", { exact: true }).fill(randomUUID())
    await login.click()

    await expect(page.getByRole("alert")).toHaveText("Invalid email or password.")
    await expect(page.getByRole("heading", { name: "Good to see you" })).toBeVisible()
    await expect(page.getByRole("button", { name: "Open profile" })).toHaveCount(0)

    await page.getByLabel("Password", { exact: true }).fill(randomUUID())
    await login.click()
    await expect(page.getByRole("heading", { name: "My recipes" })).toBeVisible()
    await page.getByRole("button", { name: "Open profile" }).click()
    await expect(page.getByLabel("Display name")).toHaveValue(profile.displayName)
    await expect(page.getByLabel("Short bio")).toHaveValue(profile.bio)

    await page.getByRole("button", { name: "Discover" }).click()
    await page.getByRole("button", { name: /^Like Creamy tomato rigatoni$/ }).click()
    await expect(
      page.getByRole("button", { name: /^Unlike Creamy tomato rigatoni$/ }),
    ).toBeVisible()

    await page.reload()
    await page.getByRole("button", { name: "Favourites", exact: true }).click()
    await page.getByRole("button", { name: /^Unlike Creamy tomato rigatoni$/ }).click()
    await expect(page.getByRole("button", { name: "Open Creamy tomato rigatoni" })).toHaveCount(0)
  })

  test("Registration page renders correctly", async ({ page }) => {
    await page.goto("/")

    await page.getByText("Join RecipeHub", { exact: true }).first().click()

    await expect(page.getByLabel("Email", { exact: true })).toBeVisible()
    await expect(page.getByLabel("Password", { exact: true })).toBeVisible()
    await expect(page.getByLabel("Confirm password")).toBeVisible()
  })
})
