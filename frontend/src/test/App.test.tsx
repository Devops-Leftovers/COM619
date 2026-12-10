import { randomUUID } from "node:crypto"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import App from "../App"
import type { AuthResponse, UserProfile } from "../api/auth"
import {
  deleteRecipe,
  getFavourites,
  getMyRecipes,
  getRecipeById,
  getRecipes,
  saveRecipe,
  setRecipeFavourite,
} from "../api/recipes"

vi.mock("../api/recipes", () => ({
  getRecipes: vi.fn(),
  getRecipeById: vi.fn(),
  getMyRecipes: vi.fn(),
  getFavourites: vi.fn(),
  saveRecipe: vi.fn(),
  deleteRecipe: vi.fn(),
  setRecipeFavourite: vi.fn(),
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
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

beforeEach(() => {
  fetchAuth.mockReset()
  vi.stubGlobal("fetch", fetchAuth)
  vi.resetAllMocks()
  vi.mocked(getMyRecipes).mockResolvedValue([])
  vi.mocked(getFavourites).mockResolvedValue([])
  vi.mocked(setRecipeFavourite).mockResolvedValue(undefined)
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

  it("saves likes through favourites and reloads them when the session is restored", async () => {
    const user = userEvent.setup()
    const { token } = mockAuthResponse()
    const firstView = render(<App />)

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
    expect(setRecipeFavourite).toHaveBeenCalledWith(token, 1, true)

    firstView.unmount()
    fetchAuth.mockResolvedValueOnce(Response.json(profile))
    vi.mocked(getFavourites).mockResolvedValueOnce([mockRecipes[0]])
    render(<App />)
    await user.click(await screen.findByRole("button", { name: "Favourites" }))
    const savedRecipe = await screen.findByRole("button", { name: "Open Creamy tomato rigatoni" })
    const savedCard = within(savedRecipe.closest("article")!)
    await user.click(savedCard.getByRole("button", { name: /^unlike creamy tomato rigatoni$/i }))
    expect(setRecipeFavourite).toHaveBeenLastCalledWith(token, 1, false)
    expect(savedRecipe).not.toBeInTheDocument()
  })

  it("keeps a new recipe draft available after an API error and retries the save", async () => {
    const user = userEvent.setup()
    const { token } = mockAuthResponse()
    const recipe = {
      ...mockRecipes[0],
      title: "New recipe",
      isPublic: true,
      authorId: profile.id,
      createdAt: "2026-11-15T00:00:00Z",
      ingredients: [{ name: "Pasta", amount: 200, unit: "g" }],
      steps: [{ instruction: "Boil the pasta.", stepNumber: 1 }],
    }
    vi.mocked(saveRecipe)
      .mockRejectedValueOnce(new Error("Unable to save the recipe."))
      .mockResolvedValueOnce(recipe)
    render(<App />)
    await submitAuthForm(user)
    await user.click(
      within(await screen.findByRole("main")).getByRole("button", { name: "Create recipe" }),
    )
    await user.type(screen.getByLabelText("Recipe title"), recipe.title)
    await user.type(
      screen.getByLabelText("Cooking time (minutes)"),
      String(recipe.cookingTimeMinutes),
    )
    await user.type(screen.getByLabelText("Servings"), String(recipe.servings))
    await user.type(screen.getByLabelText("Ingredient 1"), "Pasta")
    await user.type(screen.getByLabelText("Amount for ingredient 1"), "200")
    await user.type(screen.getByLabelText("Unit for ingredient 1"), "g")
    await user.type(screen.getByLabelText("Step 1"), "Boil the pasta.")
    await user.click(screen.getByRole("button", { name: "Save recipe" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Unable to save the recipe.")
    expect(screen.getByLabelText("Recipe title")).toHaveValue(recipe.title)
    vi.mocked(getMyRecipes).mockResolvedValue([{ ...recipe, updatedAt: null }])
    await user.click(screen.getByRole("button", { name: "Save recipe" }))
    expect(saveRecipe).toHaveBeenLastCalledWith(token, {
      title: recipe.title,
      description: null,
      cookingTimeMinutes: recipe.cookingTimeMinutes,
      servings: recipe.servings,
      photoUrl: null,
      isPublic: true,
      ingredients: recipe.ingredients,
      steps: ["Boil the pasta."],
    })
    expect(await screen.findByRole("heading", { name: recipe.title })).toBeInTheDocument()
  })

  it("edits and deletes the selected private recipe after confirmation", async () => {
    const user = userEvent.setup()
    const { token } = mockAuthResponse()
    const recipe = {
      ...mockRecipes[1],
      isPublic: false,
      authorId: profile.id,
      createdAt: "2026-11-15T00:00:00Z",
      updatedAt: "2026-11-15T00:00:00Z",
      ingredients: [{ name: "Lentils", amount: 200, unit: "g" }],
      steps: [{ instruction: "Cook until tender.", stepNumber: 1 }],
    }
    vi.mocked(getMyRecipes).mockResolvedValue([recipe])
    vi.mocked(getRecipeById).mockResolvedValue(recipe)
    vi.mocked(saveRecipe).mockResolvedValue(recipe)
    vi.mocked(deleteRecipe).mockResolvedValue(undefined)
    render(<App />)
    await submitAuthForm(user)
    await user.click(await screen.findByRole("button", { name: "Edit" }))
    const title = await screen.findByLabelText("Recipe title")
    expect(title).toHaveValue(recipe.title)
    await user.clear(title)
    await user.type(title, "Lentil and spinach soup")
    await user.click(screen.getByRole("button", { name: "Save recipe" }))
    expect(getRecipeById).toHaveBeenCalledWith(recipe.id, token, expect.any(AbortSignal))
    expect(saveRecipe).toHaveBeenCalledWith(
      token,
      expect.objectContaining({
        title: "Lentil and spinach soup",
        isPublic: false,
        ingredients: recipe.ingredients,
        steps: ["Cook until tender."],
      }),
      recipe.id,
    )

    await user.click(await screen.findByRole("button", { name: /^Delete$/ }))
    const dialog = screen.getByRole("dialog", { name: "Delete this recipe?" })
    expect(dialog).toHaveTextContent(recipe.title)
    expect(deleteRecipe).not.toHaveBeenCalled()
    vi.mocked(getMyRecipes).mockResolvedValue([])
    await user.click(within(dialog).getByRole("button", { name: "Yes, delete" }))
    expect(deleteRecipe).toHaveBeenCalledWith(token, recipe.id)
    expect(await screen.findByText(/haven.t created any recipes/)).toBeInTheDocument()
  })

  it("saves profile settings and deletes the account only after confirmation", async () => {
    const user = userEvent.setup()
    const { token } = mockAuthResponse()
    const password = "TestPassword123!"

    fetchAuth.mockResolvedValueOnce(new Response(null, { status: 204 }))
    fetchAuth.mockResolvedValueOnce(new Response(null, { status: 204 }))

    render(<App />)
    await submitAuthForm(user)

    await user.click(await screen.findByRole("button", { name: "Open profile" }))

    const name = screen.getByLabelText("Display name")
    await user.clear(name)
    await user.type(name, "Jordan Lane")

    await user.click(screen.getByRole("button", { name: "Save changes" }))

    expect(await screen.findByRole("button", { name: "Changes saved" })).toBeInTheDocument()

    expect(fetchAuth).toHaveBeenNthCalledWith(
      3,
      "/api/auth/me",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify({
          displayName: "Jordan Lane",
          bio: profile.bio,
          darkMode: false,
          units: "Imperial",
        }),
      }),
    )

    await user.click(screen.getByRole("button", { name: "Delete account" }))
    expect(fetchAuth).toHaveBeenCalledTimes(3)

    let dialog = screen.getByRole("dialog", { name: "Delete your account?" })

    await user.click(within(dialog).getByRole("button", { name: "Cancel" }))
    expect(dialog).not.toBeInTheDocument()
    expect(fetchAuth).toHaveBeenCalledTimes(3)

    await user.click(screen.getByRole("button", { name: "Delete account" }))
    dialog = screen.getByRole("dialog", { name: "Delete your account?" })

    await user.click(within(dialog).getByRole("button", { name: "Yes, delete my account" }))

    expect(within(dialog).getByRole("alert")).toHaveTextContent("Enter your password to confirm.")
    expect(fetchAuth).toHaveBeenCalledTimes(3)

    await user.type(within(dialog).getByLabelText("Confirm with your password"), password)

    await user.click(within(dialog).getByRole("button", { name: "Yes, delete my account" }))

    expect(fetchAuth).toHaveBeenNthCalledWith(4, "/api/auth/me", {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
    })

    await waitFor(() => {
      expectSignedOut()
      expect(sessionStorage.getItem("recipehub-session")).toBeNull()
    })
  })

  it("keeps the session after a rejected password and clears the password on cancel", async () => {
    const user = userEvent.setup()
    const { token } = mockAuthResponse()
    let respond!: (response: Response) => void
    fetchAuth.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          respond = resolve
        }),
    )
    render(<App />)
    await submitAuthForm(user)
    await user.click(await screen.findByRole("button", { name: "Open profile" }))
    const openDialog = screen.getByRole("button", { name: "Delete account" })
    await user.click(openDialog)

    const dialog = screen.getByRole("dialog", { name: "Delete your account?" })
    await user.type(
      within(dialog).getByLabelText("Confirm with your password"),
      "WrongTestPassword!",
    )
    const confirm = within(dialog).getByRole("button", { name: "Yes, delete my account" })
    await user.click(confirm)
    expect(confirm).toBeDisabled()
    await user.click(confirm)
    expect(fetchAuth).toHaveBeenCalledTimes(3)

    respond(Response.json({ message: "Password is incorrect." }, { status: 400 }))
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Password is incorrect.")
    expect(sessionStorage.getItem("recipehub-session")).toBe(token)
    expect(screen.getByRole("button", { name: "Open profile" })).toBeInTheDocument()

    await user.click(within(dialog).getByRole("button", { name: "Cancel" }))
    await user.click(openDialog)
    const reopenedDialog = screen.getByRole("dialog", { name: "Delete your account?" })
    expect(within(reopenedDialog).getByLabelText("Confirm with your password")).toHaveValue("")
    expect(within(reopenedDialog).queryByRole("alert")).not.toBeInTheDocument()
    expect(fetchAuth).toHaveBeenCalledTimes(3)
  })

  it("displays an error when the recipe API fails", async () => {
    vi.mocked(getRecipes).mockRejectedValueOnce(new Error("API unavailable"))

    render(<App />)

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn't load recipes. Check that the RecipeHub API is running.",
    )
  })
})
