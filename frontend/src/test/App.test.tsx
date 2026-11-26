import { randomUUID } from "node:crypto"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import App from "../App"
import type { AuthResponse, UserProfile } from "../api/auth"
import { getRecipes } from "../api/recipes"

vi.mock("../api/recipes", () => ({
  getRecipes: vi.fn(),
  getRecipeById: vi.fn(),
}))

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

const profile: UserProfile = {
  id: "test-user",
  displayName: "Jordan Patel",
  email: "jordan@example.test",
  bio: "I cook with seasonal ingredients.",
  darkMode: false,
  units: "imperial",
}
const fetchAuth = vi.fn<typeof fetch>()
const password = randomUUID()

function mockAuthResponse(profileResponse = Response.json(profile)) {
  const response: AuthResponse = {
    token: randomUUID(),
    expiresAt: new Date(Date.now() + 60_000).toISOString(),
    userId: profile.id,
    displayName: profile.displayName,
    email: profile.email,
  }
  fetchAuth.mockResolvedValueOnce(Response.json(response)).mockResolvedValueOnce(profileResponse)
  return response
}

async function submitAuthForm(user: ReturnType<typeof userEvent.setup>, register = false) {
  await user.click(screen.getByRole("button", { name: register ? "Join RecipeHub" : "Log in" }))
  if (register) {
    await user.type(screen.getByLabelText("Full name"), "Jordan P.")
    await user.type(screen.getByLabelText("Confirm password"), password)
  }
  await user.type(screen.getByLabelText("Email", { exact: true }), profile.email)
  await user.type(screen.getByLabelText("Password", { exact: true }), password)
  await user.click(screen.getByRole("button", { name: register ? "Create account" : "Log in" }))
}

function expectSignedOut() {
  expect(screen.queryByRole("button", { name: "Open profile" })).not.toBeInTheDocument()
  expect(screen.queryByRole("heading", { name: "My recipes" })).not.toBeInTheDocument()
}

afterEach(() => {
  vi.unstubAllGlobals()
})

beforeEach(() => {
  fetchAuth.mockReset()
  vi.stubGlobal("fetch", fetchAuth)
  vi.clearAllMocks()
  vi.stubGlobal("scrollTo", vi.fn())

  vi.mocked(getRecipes).mockImplementation(async ({ search, page }) => {
    const items = mockRecipes.filter((recipe) => recipe.title.toLowerCase().includes(search))
    return { items, page, pageSize: 12, totalCount: items.length }
  })
})

describe("RecipeHub frontend tests", () => {
  it("displays the correct recipe information", async () => {
    render(<App />)

    const recipeButton = await screen.findByRole("button", {
      name: "Open Creamy tomato rigatoni",
    })

    const recipeCard = recipeButton.closest("article")

    expect(recipeCard).not.toBeNull()

    const card = within(recipeCard!)

    expect(card.getByText("Creamy tomato rigatoni")).toBeInTheDocument()
    expect(card.getByText("by Maya Chen")).toBeInTheDocument()
    expect(card.getByText("35 min")).toBeInTheDocument()

    expect(getRecipes).toHaveBeenCalled()
  })

  it("filters recipes by search term", async () => {
    const user = userEvent.setup()

    render(<App />)

    await screen.findByRole("button", {
      name: "Open Golden lentil soup",
    })

    const searchInput = screen.getByRole("textbox", {
      name: "Search recipes",
    })

    await user.type(searchInput, "lentil")
    await user.click(screen.getByRole("button", { name: "Search" }))

    expect(
      await screen.findByRole("button", {
        name: "Open Golden lentil soup",
      }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole("button", {
        name: "Open Creamy tomato rigatoni",
      }),
    ).not.toBeInTheDocument()
    expect(getRecipes).toHaveBeenLastCalledWith(
      { search: "lentil", page: 1 },
      expect.any(AbortSignal),
    )
  })

  it("appends the next recipe page and stops when all recipes are loaded", async () => {
    const user = userEvent.setup()
    vi.mocked(getRecipes).mockImplementation(async ({ page }) => ({
      items: page === 1 ? mockRecipes.slice(0, 3) : mockRecipes.slice(3),
      page,
      pageSize: 3,
      totalCount: mockRecipes.length,
    }))
    render(<App />)

    const loadMore = await screen.findByRole("button", { name: "Load more recipes" })
    await user.click(loadMore)

    expect(await screen.findByRole("button", { name: "Open Roasted harvest bowl" })).toBeVisible()
    expect(screen.getByRole("button", { name: "Open Creamy tomato rigatoni" })).toBeVisible()
    expect(loadMore).not.toBeInTheDocument()
    expect(getRecipes).toHaveBeenLastCalledWith({ search: "", page: 2 }, expect.any(AbortSignal))
  })

  it("filters recipes by vegetarian category", async () => {
    const user = userEvent.setup()

    render(<App />)

    await screen.findByRole("button", {
      name: "Open Golden lentil soup",
    })

    await user.click(screen.getByRole("button", { name: "Vegetarian" }))

    expect(
      screen.getByRole("button", {
        name: "Open Golden lentil soup",
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole("button", {
        name: "Open Roasted harvest bowl",
      }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole("button", {
        name: "Open Creamy tomato rigatoni",
      }),
    ).not.toBeInTheDocument()
  })

  it("displays the login form and allows users to log in", async () => {
    const user = userEvent.setup()

    render(<App />)

    const response = mockAuthResponse()
    await submitAuthForm(user)

    await screen.findByRole("heading", { name: "My recipes" })
    expect(fetchAuth).toHaveBeenNthCalledWith(
      1,
      "/api/auth/login",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ email: profile.email, password }),
      }),
    )
    expect(fetchAuth).toHaveBeenNthCalledWith(
      2,
      "/api/auth/me",
      expect.objectContaining({
        method: "GET",
        headers: { Authorization: "Bearer " + response.token },
      }),
    )
    const profileButton = screen.getByRole("button", { name: "Open profile" })
    expect(profileButton).toHaveTextContent("JP")
    await user.click(profileButton)

    expect(screen.getByLabelText("Display name")).toHaveValue(profile.displayName)
    expect(screen.getByText(profile.email)).toBeInTheDocument()
    expect(screen.getByLabelText("Short bio")).toHaveValue(profile.bio)
  })

  it.each([
    [
      "rejected credentials",
      () => Promise.resolve(new Response(null, { status: 401 })),
      "Invalid email or password.",
    ],
    [
      "a network error",
      () => Promise.reject(new TypeError("Failed to fetch")),
      "Unable to reach RecipeHub. Please try again.",
    ],
  ])("stays signed out after %s", async (_scenario, result, message) => {
    const user = userEvent.setup()
    fetchAuth.mockImplementationOnce(result)
    render(<App />)

    await submitAuthForm(user)

    expect(await screen.findByRole("alert")).toHaveTextContent(message)
    expect(screen.getByRole("heading", { name: "Good to see you" })).toBeInTheDocument()
    expect(fetchAuth).toHaveBeenCalledTimes(1)
    expectSignedOut()
  })

  it("stays signed out when the profile endpoint rejects the token", async () => {
    const user = userEvent.setup()
    mockAuthResponse(new Response(null, { status: 401 }))
    render(<App />)

    await submitAuthForm(user)

    expect(await screen.findByRole("alert")).toHaveTextContent("Unable to retrieve your account.")
    expectSignedOut()
  })

  it("displays registration validation errors and stays signed out", async () => {
    const user = userEvent.setup()
    fetchAuth.mockResolvedValueOnce(
      Response.json(
        {
          errors: { DuplicateEmail: ["This email is already registered."] },
        },
        { status: 400 },
      ),
    )
    render(<App />)

    await submitAuthForm(user, true)

    expect(await screen.findByRole("alert")).toHaveTextContent("This email is already registered.")
    expect(screen.getByRole("heading", { name: "Join RecipeHub" })).toBeInTheDocument()
    expect(fetchAuth).toHaveBeenCalledTimes(1)
    expectSignedOut()
  })

  it("signs in a newly registered user with the verified account identity", async () => {
    const user = userEvent.setup()
    mockAuthResponse()
    render(<App />)

    await submitAuthForm(user, true)

    await screen.findByRole("heading", { name: "My recipes" })
    expect(screen.getByText("Welcome to RecipeHub, Jordan Patel!")).toBeInTheDocument()
    expect(fetchAuth).toHaveBeenNthCalledWith(
      1,
      "/api/auth/register",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          displayName: "Jordan P.",
          email: profile.email,
          password,
          confirmPassword: password,
        }),
      }),
    )
  })

  it("allows a logged-in user to like and unlike a recipe", async () => {
    const user = userEvent.setup()
    mockAuthResponse()
    render(<App />)

    await submitAuthForm(user)
    await screen.findByRole("heading", { name: "My recipes" })
    await user.click(screen.getByRole("button", { name: "Discover" }))

    const recipeButton = await screen.findByRole("button", {
      name: "Open Creamy tomato rigatoni",
    })

    const card = within(recipeButton.closest("article")!)

    const likeButton = card.getByRole("button", {
      name: /^like creamy tomato rigatoni$/i,
    })

    await user.click(likeButton)

    const unlikeButton = card.getByRole("button", {
      name: /^unlike creamy tomato rigatoni$/i,
    })

    expect(unlikeButton).toBeInTheDocument()
    expect(card.getByText("Liked")).toBeInTheDocument()

    await user.click(unlikeButton)

    expect(
      card.getByRole("button", {
        name: /^like creamy tomato rigatoni$/i,
      }),
    ).toBeInTheDocument()
  })

  it("displays an error when the recipe API fails", async () => {
    vi.mocked(getRecipes).mockRejectedValueOnce(new Error("API unavailable"))

    render(<App />)

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn't load recipes. Check that the RecipeHub API is running.",
    )
  })
})
