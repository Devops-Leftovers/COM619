
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import App from "../App"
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

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal("scrollTo", vi.fn())

  vi.mocked(getRecipes).mockResolvedValue({
    items: mockRecipes,
    page: 1,
    pageSize: 10,
    totalCount: mockRecipes.length,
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
      screen.getByRole("button", {
        name: "Open Golden lentil soup",
      }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole("button", {
        name: "Open Creamy tomato rigatoni",
      }),
    ).not.toBeInTheDocument()
  })

  it("filters recipes by vegetarian category", async () => {
    const user = userEvent.setup()

    render(<App />)

    await screen.findByRole("button", {
      name: "Open Golden lentil soup",
    })

    await user.click(
      screen.getByRole("button", { name: "Vegetarian" }),
    )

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

    await user.click(
      screen.getByRole("button", { name: "Log in" }),
    )

    expect(
      screen.getByRole("heading", { name: "Good to see you" }),
    ).toBeInTheDocument()

    await user.type(
      screen.getByRole("textbox", { name: "University email" }),
      "student@university.edu",
    )

    const password = document.querySelector(
      'input[type="password"]',
    ) as HTMLInputElement

    await user.type(password, "Password123")

    await user.click(
      screen.getByRole("button", { name: "Log in" }),
    )

    expect(
      screen.getByRole("heading", { name: "My recipes" }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole("button", { name: "Open profile" }),
    ).toBeInTheDocument()
  })

  it("allows a logged-in user to like and unlike a recipe", async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.click(
      screen.getByRole("button", { name: "Log in" }),
    )

    await user.type(
      screen.getByRole("textbox", { name: "University email" }),
      "student@university.edu",
    )

    const password = document.querySelector(
      'input[type="password"]',
    ) as HTMLInputElement

    await user.type(password, "Password123")

    await user.click(
      screen.getByRole("button", { name: "Log in" }),
    )

    await user.click(
      screen.getByRole("button", { name: "Discover" }),
    )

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
    vi.mocked(getRecipes).mockRejectedValueOnce(
      new Error("API unavailable"),
    )

    render(<App />)

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent(
      "Couldn't load recipes. Check that the RecipeHub API is running.",
    )
  })
})
