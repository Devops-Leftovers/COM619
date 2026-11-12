
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import App from "../App"

describe("RecipeHub frontend tests", () => {
  it("displays the correct recipe information", () => {
    vi.stubGlobal("scrollTo", vi.fn())

    render(<App />)

    const recipeButton = screen.getByRole("button", {
      name: "Open Creamy tomato rigatoni",
    })

    const recipeCard = recipeButton.closest("article")

    expect(recipeCard).not.toBeNull()

    const card = within(recipeCard!)

    expect(card.getByText("Creamy tomato rigatoni")).toBeInTheDocument()
    expect(card.getByText("by Maya Chen")).toBeInTheDocument()
    expect(card.getByText("35 min")).toBeInTheDocument()
    expect(card.getByText("248")).toBeInTheDocument()
  })

  it("filters recipes by search term", async () => {
    const user = userEvent.setup()

    render(<App />)

    const searchInput = screen.getByRole("textbox", {
      name: "Search recipes",
    })

    await user.type(searchInput, "lentil")
    await user.click(screen.getByRole("button", { name: "Search" }))

    expect(
      screen.getByRole("button", { name: "Open Golden lentil soup" }),
    ).toBeInTheDocument()

    expect(
      screen.queryByRole("button", { name: "Open Creamy tomato rigatoni" }),
    ).not.toBeInTheDocument()
  })

  it("filters recipes by vegetarian category", async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.click(screen.getByRole("button", { name: "Vegetarian" }))

    expect(
      screen.getByRole("button", { name: "Open Golden lentil soup" }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole("button", { name: "Open Roasted harvest bowl" }),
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

    await user.click(screen.getByRole("button", { name: "Log in" }))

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

    await user.click(screen.getByRole("button", { name: "Log in" }))

    expect(
      screen.getByRole("heading", { name: "My recipes" }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole("button", { name: "Open profile" }),
    ).toBeInTheDocument()
  })
})
