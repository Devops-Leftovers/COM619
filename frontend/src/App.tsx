import {
  deleteAccount,
  getCurrentUser,
  loginUser,
  registerUser,
  updateProfile,
  type ProfileUpdate,
  type UserProfile,
} from "./api/auth"
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import {
  deleteRecipe,
  getFavourites,
  getMyRecipes,
  getRecipes,
  getRecipeById,
  saveRecipe,
  setRecipeFavourite,
  type IngredientDto,
  type OwnedRecipeDto,
  type RecipeDetailDto,
  type RecipeSummaryDto,
  type SaveRecipeRequest,
} from "./api/recipes"
type Screen =
  | "home"
  | "login"
  | "register"
  | "detail"
  | "my-recipes"
  | "create"
  | "edit"
  | "settings"
  | "favourites"
  | "design-system"

type IconName =
  | "search"
  | "clock"
  | "heart"
  | "bookmark"
  | "user"
  | "plus"
  | "edit"
  | "trash"
  | "chevron"
  | "upload"
  | "leaf"
  | "sun"
  | "moon"
  | "check"
  | "close"
  | "message"
  | "servings"
  | "globe"
  | "lock"

const photos = {
  pasta:
    "https://images.unsplash.com/photo-1649334021195-fbe5f2b3111e?auto=format&fit=crop&w=1200&q=85",
  soup: "https://images.unsplash.com/photo-1680420572234-1acdf5b8fb89?auto=format&fit=crop&w=1200&q=85",
  tomato:
    "https://images.unsplash.com/photo-1619865259873-5129c88d3122?auto=format&fit=crop&w=1200&q=85",
  feast:
    "https://images.unsplash.com/photo-1643845257738-c9d72b086fbe?auto=format&fit=crop&w=1200&q=85",
  salad:
    "https://images.unsplash.com/photo-1632140274196-ca83222449d6?auto=format&fit=crop&w=1200&q=85",
  vegetables:
    "https://images.unsplash.com/photo-1589304294069-2b3b121dfde0?auto=format&fit=crop&w=1200&q=85",
}

type Recipe = {
  id?: number
  title: string
  author: string
  time: string
  likes: number | null
  image: string
  tag: string
}

// Visual-only examples, retained for the design system and starter photo/category metadata.
const recipes: Recipe[] = [
  {
    title: "Creamy tomato rigatoni",
    author: "Maya Chen",
    time: "35 min",
    likes: 248,
    image: photos.pasta,
    tag: "Pasta",
  },
  {
    title: "Golden lentil soup",
    author: "Sam Okafor",
    time: "45 min",
    likes: 192,
    image: photos.soup,
    tag: "Vegetarian",
  },
  {
    title: "Herby tomato panzanella",
    author: "Leah Martin",
    time: "20 min",
    likes: 165,
    image: photos.tomato,
    tag: "Quick",
  },
  {
    title: "Sunday sharing table",
    author: "Jamie Liu",
    time: "60 min",
    likes: 311,
    image: photos.feast,
    tag: "Dinner",
  },
  {
    title: "Garden crunch salad",
    author: "Priya Shah",
    time: "15 min",
    likes: 126,
    image: photos.salad,
    tag: "Healthy",
  },
  {
    title: "Roasted harvest bowl",
    author: "Noah Williams",
    time: "40 min",
    likes: 204,
    image: photos.vegetables,
    tag: "Vegan",
  },
]

// Database-owned recipe fields are always loaded from the API.
// The original starter photos and category tags remain presentation-only metadata.
function mapApiRecipe(item: RecipeSummaryDto): Recipe {
  const sample = recipes.find((r) => r.title === item.title)
  return {
    id: item.id,
    title: item.title,
    author: item.authorName,
    time: `${item.cookingTimeMinutes} min`,
    likes: item.likeCount ?? null,
    image: item.photoUrl || sample?.image || photos.vegetables,
    tag: sample?.tag || "Recipe",
  }
}
type RecipeInformation = {
  description: string
  servings: number
  ingredients: [string, string][]
  method: string[]
}
const recipeInformation: Record<string, RecipeInformation> = {
  "Creamy tomato rigatoni": {
    description:
      "A silky, comforting tomato pasta with garlic, parmesan, and a bright finish of lemon. Weeknight-friendly and endlessly satisfying.",
    servings: 4,
    ingredients: [
      ["Rigatoni pasta", "400 g"],
      ["Olive oil", "2 tbsp"],
      ["Garlic cloves", "3"],
      ["Crushed tomatoes", "400 g"],
      ["Double cream", "120 ml"],
      ["Parmesan", "60 g"],
      ["Lemon", "½"],
      ["Fresh basil", "1 handful"],
    ],
    method: [
      "Boil the pasta in salted water until al dente, reserving a cup of cooking water.",
      "Warm the oil and gently cook the sliced garlic for a minute.",
      "Add the tomatoes and simmer for 12–15 minutes.",
      "Stir in cream and parmesan, then toss in the pasta with a splash of pasta water.",
      "Finish with lemon zest, fresh basil and black pepper.",
    ],
  },
  "Golden lentil soup": {
    description:
      "A hearty golden lentil soup with warming spices, tomatoes and a fresh lemon finish.",
    servings: 4,
    ingredients: [
      ["Red lentils", "250 g"],
      ["Onion", "1"],
      ["Carrots", "2"],
      ["Garlic cloves", "2"],
      ["Vegetable stock", "900 ml"],
      ["Chopped tomatoes", "200 g"],
      ["Ground cumin", "1 tsp"],
      ["Turmeric", "½ tsp"],
      ["Lemon", "½"],
    ],
    method: [
      "Rinse the lentils and finely chop the onion and carrots.",
      "Soften the onion and carrots in a little oil; add garlic, cumin and turmeric.",
      "Stir in lentils, tomatoes and vegetable stock.",
      "Simmer for about 25–30 minutes until the lentils are tender.",
      "Season, add lemon juice and serve warm.",
    ],
  },
  "Herby tomato panzanella": {
    description: "A fresh Italian-style tomato and bread salad with basil and a tangy dressing.",
    servings: 2,
    ingredients: [
      ["Ripe tomatoes", "400 g"],
      ["Day-old bread", "150 g"],
      ["Cucumber", "½"],
      ["Red onion", "½"],
      ["Fresh basil", "1 handful"],
      ["Olive oil", "3 tbsp"],
      ["Red wine vinegar", "1 tbsp"],
      ["Salt and pepper", "To taste"],
    ],
    method: [
      "Tear the bread into bite-size pieces and toast lightly if soft.",
      "Chop the tomatoes and cucumber and thinly slice the red onion.",
      "Whisk together oil, vinegar, salt and pepper.",
      "Toss the vegetables and bread with the dressing.",
      "Fold in basil and let stand for 5 minutes before serving.",
    ],
  },
  "Sunday sharing table": {
    description:
      "A generous sharing meal with roasted vegetables, pasta and a colourful side salad.",
    servings: 6,
    ingredients: [
      ["Mixed vegetables", "800 g"],
      ["Pasta", "500 g"],
      ["Tomato sauce", "500 ml"],
      ["Mixed salad leaves", "150 g"],
      ["Cherry tomatoes", "200 g"],
      ["Olive oil", "3 tbsp"],
      ["Garlic cloves", "3"],
      ["Dried oregano", "1 tsp"],
    ],
    method: [
      "Heat the oven to 200°C and cut the vegetables into chunks.",
      "Toss vegetables with olive oil, garlic and oregano; roast for 30–35 minutes.",
      "Cook pasta in salted water and heat the tomato sauce separately.",
      "Combine the cooked pasta and sauce, then arrange with the roasted vegetables.",
      "Prepare the side salad and serve everything on the table to share.",
    ],
  },
  "Garden crunch salad": {
    description:
      "A crunchy, refreshing salad packed with colourful vegetables and a simple lemon dressing.",
    servings: 2,
    ingredients: [
      ["Mixed salad leaves", "120 g"],
      ["Cucumber", "½"],
      ["Carrot", "1"],
      ["Cherry tomatoes", "150 g"],
      ["Apple", "1"],
      ["Pumpkin seeds", "2 tbsp"],
      ["Olive oil", "2 tbsp"],
      ["Lemon juice", "1 tbsp"],
    ],
    method: [
      "Wash and dry the salad leaves.",
      "Slice the cucumber and apple, grate the carrot and halve the tomatoes.",
      "Whisk olive oil with lemon juice and a pinch of salt.",
      "Toss the vegetables and apple in a large bowl.",
      "Sprinkle with pumpkin seeds and add the dressing just before serving.",
    ],
  },
  "Roasted harvest bowl": {
    description:
      "A nourishing plant-based bowl with roasted seasonal vegetables and a creamy tahini dressing.",
    servings: 2,
    ingredients: [
      ["Sweet potato", "1 large"],
      ["Chickpeas", "1 tin (400 g)"],
      ["Broccoli", "200 g"],
      ["Cooked quinoa", "200 g"],
      ["Olive oil", "2 tbsp"],
      ["Smoked paprika", "1 tsp"],
      ["Tahini", "2 tbsp"],
      ["Lemon juice", "1 tbsp"],
    ],
    method: [
      "Heat the oven to 200°C and dice the sweet potato.",
      "Drain chickpeas; toss with sweet potato, broccoli, oil and smoked paprika.",
      "Roast for 25–30 minutes until vegetables are tender.",
      "Whisk tahini with lemon juice and a little water to make a dressing.",
      "Divide quinoa between bowls, add roast vegetables and drizzle with dressing.",
    ],
  },
}

function Icon({
  name,
  size = 18,
  filled = false,
}: {
  name: IconName
  size?: number
  filled?: boolean
}) {
  const paths: Record<IconName, ReactNode> = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5a5.5 5.5 0 0 0 1-8.9Z" />
    ),
    bookmark: <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),
    edit: (
      <>
        <path d="m15 5 4 4L8 20l-5 1 1-5Z" />
        <path d="m13 7 4 4" />
      </>
    ),
    trash: (
      <>
        <path d="M4 7h16" />
        <path d="M9 7V4h6v3M7 7l1 14h8l1-14" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
    upload: (
      <>
        <path d="M12 16V4m0 0L7 9m5-5 5 5" />
        <path d="M4 16v4h16v-4" />
      </>
    ),
    leaf: (
      <>
        <path d="M20 4C11 4 5 8 5 15c0 2 1 4 3 5 1-7 5-10 10-13" />
        <path d="M8 20c3 0 7-1 9-4 2-3 3-8 3-12" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
    moon: <path d="M21 14.5A8.5 8.5 0 0 1 9.5 3 9 9 0 1 0 21 14.5Z" />,
    check: <path d="m5 12 4 4L19 6" />,
    close: (
      <>
        <path d="M6 6l12 12" />
        <path d="M18 6 6 18" />
      </>
    ),
    message: <path d="M21 12a8 8 0 0 1-8 8H5l-3 2 1-5a9 9 0 1 1 18-5Z" />,
    servings: (
      <>
        <circle cx="8" cy="8" r="3" />
        <circle cx="17" cy="9" r="2" />
        <path d="M2 20a6 6 0 0 1 12 0m0-5a5 5 0 0 1 7 5" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
  }
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function Heading({
  as = "h1",
  children,
  className = "",
}: {
  as?: "h1" | "h2" | "h3"
  children: ReactNode
  className?: string
}) {
  const Tag = as
  return <Tag className={className}>{children}</Tag>
}

function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  className = "",
  disabled = false,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: "primary" | "secondary" | "ghost" | "danger" | "dark"
  type?: "button" | "submit"
  className?: string
  disabled?: boolean
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`btn btn-${variant} ${className}`}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

function Field({
  label,
  placeholder,
  value,
  type = "text",
  error,
  textarea,
  onChange,
}: {
  label: string
  placeholder?: string
  value?: string
  type?: string
  error?: string
  textarea?: boolean
  onChange?: (value: string) => void
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {textarea ? (
        <textarea
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange?.(event.target.value)}
          rows={4}
        />
      ) : (
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange?.(event.target.value)}
        />
      )}
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}

function Logo({ onClick }: { onClick: () => void }) {
  return (
    <button className="logo" onClick={onClick} aria-label="RecipeHub home">
      <span className="logo-mark">
        <Icon name="leaf" size={20} />
      </span>
      <span>
        Recipe<span>Hub</span>
      </span>
    </button>
  )
}

function userInitials(displayName: string): string {
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0]?.toUpperCase() ?? "")
    .join("")
  return initials || "?"
}

function Header({
  screen,
  navigate,
  loggedIn,
  darkMode,
  onToggleDarkMode,
  profilePhoto,
  user,
}: {
  screen: Screen
  navigate: (screen: Screen) => void
  loggedIn: boolean
  darkMode: boolean
  onToggleDarkMode: () => void
  profilePhoto: string | null
  user: UserProfile | null
}) {
  return (
    <header className="header">
      <div className="nav-shell">
        <Logo onClick={() => navigate("home")} />

        <nav className="main-nav" aria-label="Main navigation">
          <button
            className={screen === "home" || screen === "detail" ? "active" : ""}
            onClick={() => navigate("home")}
          >
            Discover
          </button>

          {loggedIn && (
            <button
              className={
                screen === "my-recipes" || screen === "create" || screen === "edit" ? "active" : ""
              }
              onClick={() => navigate("my-recipes")}
            >
              My recipes
            </button>
          )}

          {loggedIn && (
            <button
              className={screen === "favourites" ? "active" : ""}
              onClick={() => navigate("favourites")}
            >
              Favourites
            </button>
          )}

          {!loggedIn && (
            <button
              onClick={() =>
                document.getElementById("community-recipes")?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Community recipes
            </button>
          )}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={darkMode}
          >
            <Icon name={darkMode ? "sun" : "moon"} size={20} />
          </button>

          {loggedIn ? (
            <>
              <Button onClick={() => navigate("create")}>
                <Icon name="plus" size={17} /> Create recipe
              </Button>

              <button
                className="avatar"
                onClick={() => navigate("settings")}
                aria-label="Open profile"
              >
                {profilePhoto ? (
                  <img src={profilePhoto} alt="Your profile" className="profile-image" />
                ) : (
                  userInitials(user?.displayName ?? "")
                )}
              </button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate("login")}>
                Log in
              </Button>

              <Button onClick={() => navigate("register")}>Join RecipeHub</Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function RecipeCard({
  recipe,
  onOpen,
  favourited = false,
  onFavourite,
  liked = false,
  onLike,
}: {
  recipe: Recipe
  onOpen: () => void
  favourited?: boolean
  onFavourite?: () => void
  liked?: boolean
  onLike?: () => void
}) {
  return (
    <article className="recipe-card">
      <div className="recipe-image-wrap">
        <button className="image-button" onClick={onOpen} aria-label={`Open ${recipe.title}`}>
          <img src={recipe.image} alt={recipe.title} />
        </button>
        <span className="category-label">{recipe.tag}</span>
        <button
          className={`save-button ${favourited ? "selected" : ""}`}
          onClick={onFavourite}
          aria-label={favourited ? "Remove from Favourites" : "Add to Favourite"}
          data-tooltip={favourited ? "REMOVE FROM FAVOURITES" : "ADD TO FAVOURITE"}
        >
          <Icon name="bookmark" size={18} filled={favourited} />
        </button>
      </div>
      <div className="recipe-card-body">
        <button className="card-title" onClick={onOpen}>
          {recipe.title}
        </button>
        <p>by {recipe.author}</p>
        <div className="card-meta">
          <span>
            <Icon name="clock" size={16} /> {recipe.time}
          </span>
          <button
            type="button"
            onClick={onLike}
            aria-label={`${liked ? "Unlike" : "Like"} ${recipe.title}`}
            aria-pressed={liked}
            title={liked ? "Unlike recipe" : "Like recipe"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              cursor: "pointer",
              background: "none",
              border: 0,
              padding: 0,
              color: "inherit",
              font: "inherit",
            }}
          >
            <Icon name="heart" size={16} filled={liked} />{" "}
            {recipe.likes === null ? (liked ? "Liked" : "—") : recipe.likes}
          </button>
        </div>
      </div>
    </article>
  )
}

function Home({
  availableRecipes,
  recipesLoading,
  recipesError,
  searchTerm,
  searchRecipes,
  totalRecipes,
  hasMoreRecipes,
  loadMoreRecipes,
  openRecipe,
  favourites,
  toggleFavourite,
}: {
  availableRecipes: Recipe[]
  recipesLoading: boolean
  recipesError: string | null
  searchTerm: string
  searchRecipes: (term: string) => void
  totalRecipes: number
  hasMoreRecipes: boolean
  loadMoreRecipes: () => void
  openRecipe: (recipe: Recipe) => void
  favourites: Map<number, Recipe>
  toggleFavourite: (recipe: Recipe) => void
}) {
  const [category, setCategory] = useState("All recipes")
  const [searchInput, setSearchInput] = useState(searchTerm)
  const categories = ["All recipes", "Quick & easy", "Vegetarian"]

  const visibleRecipes = availableRecipes.filter((recipe) => {
    return (
      category === "All recipes" ||
      (category === "Quick & easy" &&
        (recipe.tag === "Quick" || parseInt(recipe.time, 10) <= 20)) ||
      (category === "Vegetarian" && ["Vegetarian", "Vegan"].includes(recipe.tag))
    )
  })
  const resultCount = category === "All recipes" ? totalRecipes : visibleRecipes.length

  const showRecipes = () => {
    document.getElementById("community-recipes")?.scrollIntoView({ behavior: "smooth" })
  }

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    searchRecipes(searchInput.trim())
    setCategory("All recipes")
    showRecipes()
  }

  const viewAllRecipes = () => {
    setSearchInput("")
    searchRecipes("")
    setCategory("All recipes")
    showRecipes()
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <Icon name="leaf" size={16} /> Made by students, shared with everyone
          </span>
          <Heading>
            Good food starts
            <br />
            with a good idea.
          </Heading>
          <p>
            Discover reliable recipes, share what you’re cooking, and save favourites for later.
          </p>
          <form className="hero-search" onSubmit={submitSearch} role="search">
            <Icon name="search" size={21} />
            <input
              aria-label="Search recipes"
              placeholder="Search recipes or creators"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
            <Button type="submit">Search</Button>
          </form>
          <p className="search-hint">Popular: pasta, soup, salad</p>
        </div>
        <div className="hero-collage" aria-hidden="true">
          <img className="hero-image hero-image-main" src={photos.feast} alt="" />
          <img className="hero-image hero-image-small" src={photos.tomato} alt="" />
        </div>
      </section>
      <main className="page-shell section-space" id="community-recipes">
        <div className="section-heading">
          <div>
            <span className="eyebrow plain">Explore our kitchen</span>
            <Heading as="h2">Fresh from the community</Heading>
          </div>
          <Button variant="secondary" onClick={viewAllRecipes}>
            View all recipes <Icon name="chevron" size={16} />
          </Button>
        </div>
        <div className="filter-row">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "filter active" : "filter"}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        {(!recipesLoading || availableRecipes.length > 0) &&
          (!recipesError || availableRecipes.length > 0) &&
          (searchTerm || category !== "All recipes") && (
            <p className="search-results-status" role="status">
              {resultCount} {resultCount === 1 ? "recipe" : "recipes"} found
              {searchTerm && ` for “${searchTerm}”`}
              {category !== "All recipes" && hasMoreRecipes && " in the recipes loaded so far"}
            </p>
          )}
        {recipesLoading && (
          <p className="search-results-status" role="status">
            Loading recipes…
          </p>
        )}
        {recipesError && (
          <p className="search-empty" role="alert">
            {recipesError}
          </p>
        )}
        {!recipesLoading && !recipesError && !hasMoreRecipes && visibleRecipes.length === 0 && (
          <p className="search-empty">
            No matching recipes found. Try another search or select “View all recipes”.
          </p>
        )}
        <div className="recipe-grid">
          {visibleRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id ?? recipe.title}
              recipe={recipe}
              onOpen={() => openRecipe(recipe)}
              favourited={recipe.id !== undefined && favourites.has(recipe.id)}
              onFavourite={() => toggleFavourite(recipe)}
              liked={recipe.id !== undefined && favourites.has(recipe.id)}
              onLike={() => toggleFavourite(recipe)}
            />
          ))}
        </div>
        {hasMoreRecipes && (
          <Button variant="secondary" onClick={loadMoreRecipes} disabled={recipesLoading}>
            Load more recipes
          </Button>
        )}
      </main>
    </>
  )
}

function Auth({
  mode,
  navigate,
  onAuthenticated,
}: {
  mode: "login" | "register"
  navigate: (screen: Screen) => void
  onAuthenticated: (
    profile: UserProfile,
    isRegistration: boolean,
    token: string,
    expiresAt: string,
  ) => void
}) {
  const register = mode === "register"
  const [displayName, setDisplayName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [authError, setAuthError] = useState("")
  const [authLoading, setAuthLoading] = useState(false)
  const pendingRequest = useRef<AbortController | null>(null)
  useEffect(() => () => pendingRequest.current?.abort(), [])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pendingRequest.current) return
    setAuthError("")

    if (register && !displayName.trim()) {
      setAuthError("Please enter your name.")
      return
    }
    if (!email.trim() || !password) {
      setAuthError("Please enter your email and password.")
      return
    }
    if (register && password.length < 8) {
      setAuthError("Your password must contain at least 8 characters.")
      return
    }
    if (register && password !== confirmPassword) {
      setAuthError("Your passwords do not match.")
      return
    }

    const request = new AbortController()
    pendingRequest.current = request
    setAuthLoading(true)
    try {
      const response = register
        ? await registerUser(
            {
              displayName: displayName.trim(),
              email: email.trim(),
              password,
              confirmPassword,
            },
            request.signal,
          )
        : await loginUser({ email: email.trim(), password }, request.signal)
      const profile = await getCurrentUser(response.token, request.signal)
      if (profile.id !== response.userId) {
        throw new Error("Unable to verify your account.")
      }
      if (!request.signal.aborted)
        onAuthenticated(profile, register, response.token, response.expiresAt)
    } catch (error) {
      if (!request.signal.aborted) {
        setAuthError(error instanceof Error ? error.message : "Unable to authenticate.")
      }
    } finally {
      pendingRequest.current = null
      if (!request.signal.aborted) setAuthLoading(false)
    }
  }
  return (
    <main className="auth-layout">
      <section className="auth-visual">
        <Logo onClick={() => navigate("home")} />
        <div className="auth-quote">
          <span className="eyebrow light">THE RECIPEHUB COMMUNITY</span>
          <Heading as="h2">
            {register ? "Cook something worth sharing." : "Welcome back to your kitchen."}
          </Heading>
          <p>
            {register
              ? "Join thousands of home cooks swapping ideas, shortcuts, and favourite meals."
              : "Your saved recipes, cooking notes, and next delicious idea are waiting."}
          </p>
        </div>
        <div className="photo-credit">Photography from the RecipeHub community</div>
      </section>
      <section className="auth-form-side">
        <div className="auth-card">
          <Button variant="ghost" className="back-button" onClick={() => navigate("home")}>
            ← Back to home
          </Button>
          <span className="eyebrow plain">{register ? "Create your account" : "Member login"}</span>
          <Heading as="h1">{register ? "Join RecipeHub" : "Good to see you"}</Heading>
          <p>
            {register
              ? "It only takes a minute to get cooking."
              : "Sign in to continue to your recipes."}
          </p>
          <form onSubmit={submit}>
            {register && (
              <Field
                label="Full name"
                placeholder="Your full name"
                value={displayName}
                onChange={setDisplayName}
              />
            )}
            <Field
              label="Email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={setEmail}
            />
            <Field
              label="Password"
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={setPassword}
            />
            {register && (
              <Field
                label="Confirm password"
                type="password"
                placeholder="Enter your password again"
                value={confirmPassword}
                onChange={setConfirmPassword}
              />
            )}
            {authError && (
              <p className="field-error" role="alert">
                {authError}
              </p>
            )}
            <Button type="submit" className="full-button" disabled={authLoading}>
              {authLoading
                ? register
                  ? "Creating account…"
                  : "Logging in…"
                : register
                  ? "Create account"
                  : "Log in"}
            </Button>
          </form>
          <p className="auth-switch">
            {register ? "Already have an account?" : "New to RecipeHub?"}{" "}
            <button onClick={() => navigate(register ? "login" : "register")}>
              {register ? "Log in" : "Create an account"}
            </button>
          </p>
        </div>
      </section>
    </main>
  )
}

function RecipeDetail({
  recipe,
  loggedIn,
  user,
  token,
  navigate,
  favourite,
  toggleFavourite,
  liked,
  toggleLike,
}: {
  recipe: Recipe
  loggedIn: boolean
  user: UserProfile | null
  token: string | null
  navigate: (screen: Screen) => void
  favourite: boolean
  toggleFavourite: () => void
  liked: boolean
  toggleLike: () => void
}) {
  const [details, setDetails] = useState<RecipeInformation | null>(
    recipe.id === undefined ? (recipeInformation[recipe.title] ?? null) : null,
  )
  const [detailError, setDetailError] = useState<string | null>(null)

  useEffect(() => {
    if (recipe.id === undefined) return
    let cancelled = false
    getRecipeById(recipe.id, token ?? undefined)
      .then((data) => {
        if (cancelled) return
        setDetails({
          description: data.description ?? "No description provided.",
          servings: data.servings,
          ingredients: data.ingredients.map(({ name, amount, unit }): [string, string] => [
            name,
            [amount, unit].filter((part) => part !== null && part !== "").join(" ") || "—",
          ]),
          method: [...data.steps]
            .sort((a, b) => a.stepNumber - b.stepNumber)
            .map((step) => step.instruction),
        })
      })
      .catch(() => {
        if (!cancelled) setDetailError("Couldn't load recipe details from the server.")
      })
    return () => {
      cancelled = true
    }
  }, [recipe.id, token])

  const [comment, setComment] = useState("")
  const [commentsByRecipe, setCommentsByRecipe] = useState<Record<string, string[]>>({})
  const comments = commentsByRecipe[recipe.title] ?? []

  const addComment = () => {
    if (!loggedIn) {
      navigate("register")
      return
    }

    if (comment.trim()) {
      setCommentsByRecipe((current) => ({
        ...current,
        [recipe.title]: [...(current[recipe.title] ?? []), comment],
      }))
      setComment("")
    }
  }

  if (detailError)
    return (
      <main className="page-shell section-space" role="alert">
        {detailError}
      </main>
    )
  if (!details)
    return (
      <main className="page-shell section-space" role="status">
        Loading recipe details…
      </main>
    )

  return (
    <main>
      <div className="page-shell detail-top">
        <button className="breadcrumb" onClick={() => navigate("home")}>
          Recipes <Icon name="chevron" size={14} /> {recipe.tag} <Icon name="chevron" size={14} />{" "}
          {recipe.title}
        </button>

        <div className="detail-grid">
          <div className="detail-photo">
            <img src={recipe.image} alt={recipe.title} />
            <span className="photo-chip">Community favourite</span>
          </div>

          <section className="detail-copy">
            <span className="eyebrow plain">{recipe.tag}</span>
            <Heading>{recipe.title}</Heading>

            <p className="detail-description">{details.description}</p>

            <div className="author-row">
              <span className="author-avatar">
                {recipe.author
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </span>

              <div>
                <strong>{recipe.author}</strong>
                <span>Student cook</span>
              </div>

              <Button variant="secondary">Follow</Button>
            </div>

            <div className="stat-grid">
              <div>
                <Icon name="clock" />
                <span>
                  Cook time
                  <strong>{recipe.time.replace("min", "minutes")}</strong>
                </span>
              </div>

              <div>
                <Icon name="servings" />
                <span>
                  Servings
                  <strong>{details.servings} people</strong>
                </span>
              </div>

              <div>
                <Icon name="heart" />
                <span>
                  Community
                  <strong>
                    {recipe.likes === null
                      ? liked
                        ? "You liked this recipe"
                        : "Likes unavailable"
                      : `${recipe.likes} likes`}
                  </strong>
                </span>
              </div>
            </div>

            <div className="detail-actions">
              <Button onClick={toggleLike} variant={liked ? "dark" : "primary"}>
                <Icon name="heart" filled={liked} /> {liked ? "Liked" : "Like recipe"}
              </Button>

              <Button
                variant="secondary"
                onClick={() => {
                  if (loggedIn) {
                    toggleFavourite()
                  } else {
                    navigate("login")
                  }
                }}
              >
                <Icon name="bookmark" filled={favourite} /> {favourite ? "Saved" : "Save"}
              </Button>
            </div>
          </section>
        </div>
      </div>

      <div className="recipe-body">
        <div className="recipe-content">
          <section>
            <div className="content-title">
              <div>
                <span className="eyebrow plain">What you’ll need</span>
                <Heading as="h2">Ingredients</Heading>
              </div>

              <span>{details.servings} servings</span>
            </div>

            <ul className="ingredient-list">
              {details.ingredients.map(([name, amount]) => (
                <li key={name}>
                  <span>{name}</span>
                  <strong>{amount}</strong>
                </li>
              ))}
            </ul>
          </section>

          <section className="method-section">
            <span className="eyebrow plain">Let’s get cooking</span>
            <Heading as="h2">Method</Heading>

            <ol className="steps">
              {details.method.map((step, index) => (
                <li key={step}>
                  <span>{index + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="comments">
            <span className="eyebrow plain">Community notes</span>

            <Heading as="h2">
              Comments <span>{comments.length}</span>
            </Heading>

            <div className="comment-compose">
              <span className="author-avatar">
                {loggedIn ? userInitials(user?.displayName ?? "") : "?"}
              </span>

              <div>
                <textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder={
                    loggedIn
                      ? "Share how it went, or leave a helpful tip…"
                      : "Log in to join the conversation"
                  }
                />

                <Button onClick={addComment}>
                  {loggedIn ? "Post comment" : "Log in to comment"}
                </Button>
              </div>
            </div>

            {comments.map((text, index) => (
              <article className="comment" key={`${text}-${index}`}>
                <span className="author-avatar">{userInitials(user?.displayName ?? "")}</span>

                <div>
                  <div className="comment-head">
                    <strong>{user?.displayName ?? "Unknown user"}</strong>
                    <span>Just now</span>
                  </div>

                  <p>{text}</p>

                  {loggedIn && (
                    <div className="comment-actions">
                      <button>
                        <Icon name="edit" size={15} /> Edit
                      </button>

                      <button
                        onClick={() =>
                          setCommentsByRecipe((current) => ({
                            ...current,
                            [recipe.title]: (current[recipe.title] ?? []).filter(
                              (_, i) => i !== index,
                            ),
                          }))
                        }
                      >
                        <Icon name="trash" size={15} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  )
}

function MyRecipes({
  navigate,
  onEdit,
  onDelete,
  owned,
  loading,
  error,
  retry,
}: {
  navigate: (screen: Screen) => void
  onEdit: (recipe: OwnedRecipeDto) => void
  onDelete: (recipe: OwnedRecipeDto) => void
  owned: OwnedRecipeDto[]
  loading: boolean
  error: string
  retry: () => void
}) {
  return (
    <main className="page-shell dashboard">
      <div className="dashboard-header">
        <div>
          <span className="eyebrow plain">Your kitchen</span>
          <Heading>My recipes</Heading>
          <p>Manage, refine, and share the dishes you’ve created.</p>
        </div>
        <Button onClick={() => navigate("create")}>
          <Icon name="plus" /> Create recipe
        </Button>
      </div>
      {!loading && !error && (
        <div className="dashboard-stats">
          <div>
            <strong>{owned.length}</strong>
            <span>Total recipes</span>
          </div>
          <div>
            <strong>{owned.filter((recipe) => recipe.isPublic).length}</strong>
            <span>Published</span>
          </div>
          {owned.every((recipe) => recipe.likeCount !== undefined) && (
            <div>
              <strong>{owned.reduce((total, recipe) => total + (recipe.likeCount ?? 0), 0)}</strong>
              <span>Total likes</span>
            </div>
          )}
        </div>
      )}
      {loading && <p role="status">Loading your recipes…</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <Button variant="secondary" onClick={retry}>
            Try again
          </Button>
        </div>
      )}
      {!loading && !error && owned.length === 0 && <p>You haven’t created any recipes yet.</p>}
      <div className="owned-list">
        {owned.map((recipe) => (
          <article className="owned-card" key={recipe.id}>
            <img src={mapApiRecipe(recipe).image} alt={recipe.title} />
            <div className="owned-copy">
              <span className={`status ${recipe.isPublic ? "public" : "private"}`}>
                <Icon name={recipe.isPublic ? "globe" : "lock"} size={13} />{" "}
                {recipe.isPublic ? "Public" : "Private"}
              </span>
              <Heading as="h3">{recipe.title}</Heading>
              <p>
                {recipe.updatedAt &&
                  `Updated ${new Date(recipe.updatedAt).toLocaleDateString()} · `}
                {recipe.cookingTimeMinutes} min
                {recipe.likeCount !== undefined && ` · ${recipe.likeCount} likes`}
              </p>
            </div>
            <div className="owned-actions">
              <Button variant="secondary" onClick={() => onEdit(recipe)}>
                <Icon name="edit" size={16} /> Edit
              </Button>
              <Button variant="ghost" className="delete-link" onClick={() => onDelete(recipe)}>
                <Icon name="trash" size={17} /> Delete
              </Button>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}

function readImageFile(
  file: File,
  maxMB: number,
  onImage: (data: string) => void,
  onError: (error: string) => void,
) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    onError("Choose a JPG, PNG or WebP image.")
    return
  }
  if (file.size > maxMB * 1024 * 1024) {
    onError(`Image must be smaller than ${maxMB} MB.`)
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === "string") {
      onImage(reader.result)
      onError("")
    }
  }
  reader.onerror = () => onError("Unable to read this image. Please try again.")
  reader.readAsDataURL(file)
}

const emptyIngredient: IngredientDto = { name: "", amount: null, unit: null }

function RecipeEditor({
  recipe,
  navigate,
  onSave,
}: {
  recipe?: RecipeDetailDto
  navigate: (screen: Screen) => void
  onSave: (recipe: SaveRecipeRequest) => Promise<void>
}) {
  const editing = recipe !== undefined
  const [title, setTitle] = useState(recipe?.title ?? "")
  const [description, setDescription] = useState(recipe?.description ?? "")
  const [minutes, setMinutes] = useState(recipe ? String(recipe.cookingTimeMinutes) : "")
  const [servings, setServings] = useState(recipe ? String(recipe.servings) : "")
  const [ingredients, setIngredients] = useState(
    recipe?.ingredients.length ? recipe.ingredients : [emptyIngredient],
  )
  const [steps, setSteps] = useState(
    recipe?.steps.length
      ? [...recipe.steps]
          .sort((a, b) => a.stepNumber - b.stepNumber)
          .map((step) => step.instruction)
      : [""],
  )
  const [visibility, setVisibility] = useState<"Public" | "Private">(
    recipe?.isPublic === false ? "Private" : "Public",
  )
  const [photoUrl, setPhotoUrl] = useState(recipe?.photoUrl ?? "")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const save = async () => {
    const cookingTimeMinutes = Number(minutes)
    const servingCount = Number(servings)
    const recipeIngredients = ingredients
      .map(({ name, amount, unit }) => ({ name: name.trim(), amount, unit: unit?.trim() || null }))
      .filter(({ name, amount, unit }) => name || amount !== null || unit)
    const instructions = steps.map((step) => step.trim()).filter(Boolean)
    if (
      !title.trim() ||
      !recipeIngredients.length ||
      recipeIngredients.some(({ name }) => !name) ||
      !instructions.length
    ) {
      setError("Enter a title, a name for each ingredient, and at least one step.")
      return
    }
    if (
      !Number.isInteger(cookingTimeMinutes) ||
      cookingTimeMinutes < 1 ||
      cookingTimeMinutes > 1440 ||
      !Number.isInteger(servingCount) ||
      servingCount < 1 ||
      servingCount > 50
    ) {
      setError("Enter a cooking time from 1 to 1440 minutes and a serving count from 1 to 50.")
      return
    }
    const photo = photoUrl.trim()
    if (photo && !/^https?:\/\//i.test(photo)) {
      setError("Enter a photo URL starting with http:// or https://.")
      return
    }
    setError("")
    setSaving(true)
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        cookingTimeMinutes,
        servings: servingCount,
        photoUrl: photo || null,
        isPublic: visibility === "Public",
        ingredients: recipeIngredients,
        steps: instructions,
      })
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to save the recipe.")
    } finally {
      setSaving(false)
    }
  }
  return (
    <main className="editor-page">
      <div className="editor-header">
        <div className="page-shell editor-header-inner">
          <div>
            <button className="breadcrumb" disabled={saving} onClick={() => navigate("my-recipes")}>
              My recipes <Icon name="chevron" size={14} /> {editing ? "Edit recipe" : "New recipe"}
            </button>
            <Heading>{editing ? "Edit recipe" : "Create a new recipe"}</Heading>
            <p>
              {editing
                ? "Update the details and keep your recipe fresh."
                : "Turn your delicious idea into something everyone can cook."}
            </p>
          </div>
          <div className="editor-header-actions">
            <Button variant="secondary" disabled={saving} onClick={() => navigate("my-recipes")}>
              Cancel
            </Button>
            <Button onClick={save} disabled={saving}>
              {saving ? (
                "Saving recipe…"
              ) : (
                <>
                  <Icon name="check" /> Save recipe
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
      {error && (
        <p className="page-shell field-error" role="alert">
          {error}
        </p>
      )}
      <div className="page-shell editor-grid">
        <div className="editor-main">
          <section className="form-card">
            <div className="form-section-title">
              <span>01</span>
              <div>
                <Heading as="h2">The basics</Heading>
                <p>Give your recipe a name and tell us what makes it special.</p>
              </div>
            </div>
            <Field
              label="Recipe title"
              value={title}
              onChange={setTitle}
              placeholder="e.g. Creamy roasted tomato pasta"
            />
            <Field
              label="Description"
              textarea
              value={description}
              onChange={setDescription}
              placeholder="Share a short, tempting description…"
            />
            <div className="two-fields">
              <Field
                label="Cooking time (minutes)"
                type="number"
                value={minutes}
                onChange={setMinutes}
                placeholder="30"
              />
              <Field
                label="Servings"
                type="number"
                value={servings}
                onChange={setServings}
                placeholder="4"
              />
            </div>
          </section>
          <section className="form-card">
            <div className="form-section-title">
              <span>02</span>
              <div>
                <Heading as="h2">Ingredients</Heading>
                <p>List everything in the order it’s used.</p>
              </div>
            </div>
            <div className="dynamic-list">
              {ingredients.map((ingredient, index) => (
                <div className="dynamic-row" key={index}>
                  <span className="drag">::</span>
                  <input
                    aria-label={`Ingredient ${index + 1}`}
                    value={ingredient.name}
                    placeholder="Ingredient"
                    onChange={(event) =>
                      setIngredients(
                        ingredients.map((item, row) =>
                          row === index ? { ...item, name: event.target.value } : item,
                        ),
                      )
                    }
                  />
                  <input
                    aria-label={`Amount for ingredient ${index + 1}`}
                    type="number"
                    min="0"
                    step="any"
                    value={ingredient.amount ?? ""}
                    placeholder="Amount"
                    onChange={(event) =>
                      setIngredients(
                        ingredients.map((item, row) =>
                          row === index
                            ? {
                                ...item,
                                amount:
                                  event.target.value === "" ? null : event.target.valueAsNumber,
                              }
                            : item,
                        ),
                      )
                    }
                  />
                  <input
                    aria-label={`Unit for ingredient ${index + 1}`}
                    value={ingredient.unit ?? ""}
                    placeholder="Unit"
                    onChange={(event) =>
                      setIngredients(
                        ingredients.map((item, row) =>
                          row === index ? { ...item, unit: event.target.value } : item,
                        ),
                      )
                    }
                  />
                  {ingredients.length > 1 && (
                    <button
                      aria-label={`Remove ingredient ${index + 1}`}
                      onClick={() => setIngredients(ingredients.filter((_, i) => i !== index))}
                    >
                      <Icon name="close" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <Button
              variant="secondary"
              onClick={() => setIngredients([...ingredients, emptyIngredient])}
            >
              <Icon name="plus" /> Add ingredient
            </Button>
          </section>
          <section className="form-card">
            <div className="form-section-title">
              <span>03</span>
              <div>
                <Heading as="h2">Method</Heading>
                <p>Break the cooking process into clear, helpful steps.</p>
              </div>
            </div>
            <div className="dynamic-list">
              {steps.map((step, index) => (
                <div className="step-editor" key={index}>
                  <span>{index + 1}</span>
                  <textarea
                    aria-label={`Step ${index + 1}`}
                    value={step}
                    placeholder="Describe this step…"
                    onChange={(e) =>
                      setSteps(steps.map((item, i) => (i === index ? e.target.value : item)))
                    }
                  />
                  {steps.length > 1 && (
                    <button
                      aria-label={`Remove step ${index + 1}`}
                      onClick={() => setSteps(steps.filter((_, i) => i !== index))}
                    >
                      <Icon name="close" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <Button variant="secondary" onClick={() => setSteps([...steps, ""])}>
              <Icon name="plus" /> Add step
            </Button>
          </section>
        </div>
        <aside className="editor-side">
          <section className="form-card sticky-card">
            <Heading as="h2">Recipe photo</Heading>
            <Field
              label="Photo URL"
              type="url"
              value={photoUrl}
              onChange={setPhotoUrl}
              placeholder="https://example.com/recipe.jpg"
            />
            <div className="visibility">
              <span className="field-label">Who can see this?</span>
              {(["Public", "Private"] as const).map((option) => (
                <button
                  className={visibility === option ? "selected" : ""}
                  onClick={() => setVisibility(option)}
                  key={option}
                >
                  <Icon name={option === "Public" ? "globe" : "lock"} />
                  <span>
                    <strong>{option}</strong>
                    <small>
                      {option === "Public" ? "Anyone can find and enjoy it" : "Only visible to you"}
                    </small>
                  </span>
                  <i>{visibility === option && <Icon name="check" size={14} />}</i>
                </button>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </main>
  )
}

function Settings({
  navigate,
  largeText,
  setLargeText,
  highContrast,
  setHighContrast,
  darkMode,
  setDarkMode,
  colourVision,
  setColourVision,
  onLogout,
  onSave,
  onDelete,
  profilePhoto,
  setProfilePhoto,
  user,
}: {
  navigate: (screen: Screen) => void
  largeText: boolean
  setLargeText: (value: boolean) => void
  highContrast: boolean
  setHighContrast: (value: boolean) => void
  darkMode: boolean
  setDarkMode: (value: boolean) => void
  colourVision: string
  setColourVision: (value: string) => void
  onLogout: () => void
  onSave: (profile: ProfileUpdate) => Promise<void>
  onDelete: (password: string) => Promise<void>
  profilePhoto: string | null
  setProfilePhoto: (value: string) => void
  user: UserProfile
}) {
  const [displayName, setDisplayName] = useState(user.displayName)
  const [bio, setBio] = useState(user.bio ?? "")
  const [settingsError, setSettingsError] = useState("")
  const [accountDeleteError, setAccountDeleteError] = useState("")
  const [accountDeleting, setAccountDeleting] = useState(false)
  const [units, setUnits] = useState(
    user.units.toLowerCase() === "imperial" ? "Imperial" : "Metric",
  )
  const [accountDeleteOpen, setAccountDeleteOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState("")
  const [profilePhotoName, setProfilePhotoName] = useState("")
  const [profilePhotoError, setProfilePhotoError] = useState("")
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle")
  useEffect(() => {
    if (saveState !== "saved") return
    const timeout = window.setTimeout(() => setSaveState("idle"), 1800)
    return () => window.clearTimeout(timeout)
  }, [saveState])

  const saveSettings = async () => {
    if (!displayName.trim() || displayName.trim().length > 100 || bio.trim().length > 500) {
      setSettingsError("Enter a display name up to 100 characters and a bio up to 500 characters.")
      return
    }
    setSettingsError("")
    setSaveState("saving")
    try {
      await onSave({ displayName: displayName.trim(), bio: bio.trim() || null, darkMode, units })
      setSaveState("saved")
    } catch (error) {
      setSaveState("idle")
      setSettingsError(error instanceof Error ? error.message : "Unable to save your profile.")
    }
  }
  const closeAccountDeletion = () => {
    if (accountDeleting) return
    setDeletePassword("")
    setAccountDeleteError("")
    setAccountDeleteOpen(false)
  }
  const confirmAccountDeletion = async () => {
    if (accountDeleting) return
    if (!deletePassword) {
      setAccountDeleteError("Enter your password to confirm.")
      return
    }
    setAccountDeleting(true)
    setAccountDeleteError("")
    try {
      await onDelete(deletePassword)
    } catch (error) {
      setAccountDeleteError(
        error instanceof Error ? error.message : "Unable to delete your account.",
      )
    } finally {
      setAccountDeleting(false)
    }
  }
  return (
    <main className="settings-page">
      <div className="page-shell settings-wrap">
        <aside className="settings-nav">
          <div className="profile-mini">
            <span className="avatar large">{userInitials(user.displayName)}</span>
            <div>
              <strong>{user.displayName}</strong>
              <span>{user.email}</span>
            </div>
          </div>
          <nav>
            <button className="active">
              <Icon name="user" /> Profile
            </button>
            <button>
              <Icon name="sun" /> Preferences
            </button>
            <button
              onClick={() =>
                document
                  .getElementById("accessibility-settings")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
            >
              <Icon name="sun" /> Accessibility
            </button>
            <button
              onClick={() =>
                document
                  .getElementById("account-privacy-settings")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
            >
              <Icon name="lock" /> Account & privacy
            </button>
          </nav>
          <Button variant="secondary" onClick={onLogout}>
            Log out
          </Button>
          <Button variant="ghost" onClick={() => navigate("home")}>
            ← Back to RecipeHub
          </Button>
        </aside>
        <div className="settings-content">
          <div className="settings-title">
            <div>
              <span className="eyebrow plain">Personal settings</span>
              <Heading>Profile & preferences</Heading>
              <p>Make RecipeHub feel like your own.</p>
            </div>
            <Button onClick={saveSettings} disabled={saveState === "saving"}>
              {saveState === "saving" ? (
                "Saving…"
              ) : (
                <>
                  <Icon name="check" /> {saveState === "saved" ? "Changes saved" : "Save changes"}
                </>
              )}
            </Button>
          </div>
          {settingsError && (
            <p className="field-error" role="alert">
              {settingsError}
            </p>
          )}
          <section className="settings-card">
            <Heading as="h2">Profile details</Heading>
            <p>This information appears alongside your recipes and comments.</p>
            <div className="photo-upload-row">
              <span className="avatar profile-avatar">
                {profilePhoto ? (
                  <img src={profilePhoto} className="profile-image" alt="Your profile" />
                ) : (
                  userInitials(user.displayName)
                )}
              </span>
              <div>
                <label className="btn btn-secondary profile-photo-button">
                  <Icon name="upload" />{" "}
                  {profilePhoto ? "Change profile photo" : "Upload new photo"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="visually-hidden-file"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (file)
                        readImageFile(
                          file,
                          5,
                          (image) => {
                            setProfilePhoto(image)
                            setProfilePhotoName(file.name)
                          },
                          setProfilePhotoError,
                        )
                      event.target.value = ""
                    }}
                  />
                </label>
                <span>{profilePhotoName || "JPG, PNG or WebP. Max size 5MB."}</span>
                {profilePhotoError && (
                  <span className="field-error" role="alert">
                    {profilePhotoError}
                  </span>
                )}
              </div>
            </div>
            <div className="settings-fields">
              <Field label="Display name" value={displayName} onChange={setDisplayName} />
              <Field label="Short bio" textarea value={bio} onChange={setBio} />
            </div>
          </section>
          <section className="settings-card">
            <Heading as="h2">App preferences</Heading>
            <p>Choose how RecipeHub looks and displays measurements.</p>
            <div className="preference-row">
              <div className="preference-label">
                <span className="pref-icon">
                  <Icon name="servings" />
                </span>
                <div>
                  <strong>Measurement units</strong>
                  <span>Choose how ingredient quantities are shown</span>
                </div>
              </div>
              <div className="segmented">
                {["Metric", "Imperial"].map((unit) => (
                  <button
                    className={units === unit ? "active" : ""}
                    onClick={() => setUnits(unit)}
                    key={unit}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>
          </section>
          <section className="settings-card" id="accessibility-settings">
            <Heading as="h2">Accessibility</Heading>
            <p>Adjust RecipeHub to make it easier and more comfortable to use.</p>
            <div className="preference-row">
              <div className="preference-label">
                <span className="pref-icon">
                  <Icon name={darkMode ? "moon" : "sun"} />
                </span>
                <div>
                  <strong>Dark mode</strong>
                  <span>Switch between light and dark appearance</span>
                </div>
              </div>
              <button
                type="button"
                className={`toggle ${darkMode ? "on" : ""}`}
                role="switch"
                aria-checked={darkMode}
                aria-label="Dark mode"
                onClick={() => setDarkMode(!darkMode)}
              >
                <span />
              </button>
            </div>
            <div className="preference-row">
              <div className="preference-label">
                <span className="pref-icon">
                  <Icon name="globe" />
                </span>
                <div>
                  <strong>Colour-vision friendly palette</strong>
                  <span>Use blue and orange accents for easier colour distinction</span>
                </div>
              </div>
              <button
                type="button"
                className={`toggle ${colourVision === "friendly" ? "on" : ""}`}
                role="switch"
                aria-checked={colourVision === "friendly"}
                aria-label="Colour-vision friendly palette"
                onClick={() =>
                  setColourVision(colourVision === "friendly" ? "default" : "friendly")
                }
              >
                <span />
              </button>
            </div>
            <div className="preference-row">
              <div className="preference-label">
                <span className="pref-icon">
                  <Icon name="user" />
                </span>
                <div>
                  <strong>Larger text</strong>
                  <span>Increase text size throughout RecipeHub</span>
                </div>
              </div>
              <button
                type="button"
                className={`toggle ${largeText ? "on" : ""}`}
                role="switch"
                aria-checked={largeText}
                aria-label="Larger text"
                onClick={() => setLargeText(!largeText)}
              >
                <span />
              </button>
            </div>
            <div className="preference-row">
              <div className="preference-label">
                <span className="pref-icon">
                  <Icon name="sun" />
                </span>
                <div>
                  <strong>High contrast</strong>
                  <span>Make text and borders more distinct</span>
                </div>
              </div>
              <button
                type="button"
                className={`toggle ${highContrast ? "on" : ""}`}
                role="switch"
                aria-checked={highContrast}
                aria-label="High contrast"
                onClick={() => setHighContrast(!highContrast)}
              >
                <span />
              </button>
            </div>
          </section>
          <section className="settings-card account-danger-zone" id="account-privacy-settings">
            <Heading as="h2">Account &amp; privacy</Heading>
            <p>Manage your RecipeHub account.</p>
            <div className="danger-zone-row">
              <div>
                <strong>Delete account</strong>
                <p>Permanently remove your account, recipes and favourites.</p>
              </div>
              <Button variant="danger" onClick={() => setAccountDeleteOpen(true)}>
                <Icon name="trash" size={16} /> Delete account
              </Button>
            </div>
          </section>
          {accountDeleteOpen && (
            <div className="modal-backdrop" role="presentation" onClick={closeAccountDeletion}>
              <div
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="account-delete-title"
                onClick={(event) => event.stopPropagation()}
              >
                <span className="danger-icon">
                  <Icon name="trash" size={24} />
                </span>
                <h2 id="account-delete-title">Delete your account?</h2>
                <p>
                  This permanently deletes your account, recipes and favourites. This action cannot
                  be undone.
                </p>
                <Field
                  label="Confirm with your password"
                  type="password"
                  value={deletePassword}
                  onChange={setDeletePassword}
                />
                {accountDeleteError && (
                  <p className="field-error" role="alert">
                    {accountDeleteError}
                  </p>
                )}
                <div className="modal-actions">
                  <Button
                    variant="secondary"
                    disabled={accountDeleting}
                    onClick={closeAccountDeletion}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="danger"
                    disabled={accountDeleting}
                    onClick={confirmAccountDeletion}
                  >
                    {accountDeleting ? "Deleting…" : "Yes, delete my account"}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

function Favourites({
  openRecipe,
  favourites,
  loading,
  error,
  retry,
  toggleFavourite,
}: {
  openRecipe: (recipe: Recipe) => void
  favourites: Map<number, Recipe>
  toggleFavourite: (recipe: Recipe) => void
  loading: boolean
  error: string
  retry: () => void
}) {
  const [search, setSearch] = useState("")
  const term = search.trim().toLowerCase()
  const saved = Array.from(favourites.values()).filter((recipe) =>
    recipe.title.toLowerCase().includes(term),
  )
  return (
    <main className="page-shell dashboard">
      <div className="dashboard-header">
        <div>
          <span className="eyebrow plain">Your collection</span>
          <Heading>Saved favourites</Heading>
          <p>The recipes you loved, all in one delicious place.</p>
        </div>
        <div className="small-search">
          <Icon name="search" />
          <input
            aria-label="Search saved recipes"
            placeholder="Search saved recipes"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>
      {loading && <p role="status">Loading your favourites…</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <Button onClick={retry}>Try again</Button>
        </div>
      )}
      {!loading && !error && saved.length === 0 && (
        <p>
          {favourites.size
            ? "No favourites match your search."
            : "You haven’t saved any recipes yet."}
        </p>
      )}
      <div className="favourite-note">
        <Icon name="bookmark" filled />
        <span>
          <strong>{favourites.size} saved recipes</strong>
          <small>Your collection is private and only visible to you.</small>
        </span>
      </div>
      <div className="recipe-grid">
        {saved.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            onOpen={() => openRecipe(recipe)}
            favourited
            onFavourite={() => toggleFavourite(recipe)}
            liked
            onLike={() => toggleFavourite(recipe)}
          />
        ))}
      </div>
    </main>
  )
}

function DesignSystem({ navigate }: { navigate: (screen: Screen) => void }) {
  const [sampleFavourite, setSampleFavourite] = useState(false)
  return (
    <main className="page-shell design-system-page">
      <div className="ds-header">
        <div>
          <span className="eyebrow plain">RecipeHub foundations · v1.0</span>
          <Heading>Design system</Heading>
          <p>A compact reference for the warm, useful, and community-led RecipeHub interface.</p>
        </div>
        <Button variant="secondary" onClick={() => navigate("home")}>
          View live product
        </Button>
      </div>

      <section className="ds-section">
        <div className="ds-section-title">
          <span>01</span>
          <div>
            <Heading as="h2">Colour</Heading>
            <p>
              Warm neutrals create an inviting canvas. Herb green signals action, trust, and fresh
              food.
            </p>
          </div>
        </div>
        <div className="swatch-grid">
          {[
            ["Herb green", "#245C3B", "Primary action"],
            ["Deep leaf", "#19472D", "Hover & emphasis"],
            ["Warm cream", "#F7F3E9", "Page background"],
            ["Recipe paper", "#FFFDF8", "Cards & surfaces"],
            ["Charcoal", "#1E2922", "Primary text"],
            ["Soft sage", "#E6EFE7", "Tint & success"],
          ].map(([name, hex, use], index) => (
            <div className="swatch" key={name}>
              <span className={`swatch-colour swatch-${index}`} />
              <div>
                <strong>{name}</strong>
                <code>{hex}</code>
                <small>{use}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="ds-section">
        <div className="ds-section-title">
          <span>02</span>
          <div>
            <Heading as="h2">Typography</Heading>
            <p>
              DM Serif Display brings warmth to headlines; DM Sans keeps functional content crisp.
            </p>
          </div>
        </div>
        <div className="type-specimens">
          <div>
            <span>Display / DM Serif Display / 60</span>
            <Heading>Good food, shared.</Heading>
          </div>
          <div>
            <span>Heading / DM Serif Display / 38</span>
            <Heading as="h2">Fresh from the community</Heading>
          </div>
          <div>
            <span>Body / DM Sans / 16</span>
            <p>
              A bright, comforting bowl of lemon orzo made for busy weeknights and hungry flatmates.
            </p>
          </div>
          <div>
            <span>Label / DM Sans / 12 / Bold</span>
            <strong>COOKING TIME · 30 MINUTES</strong>
          </div>
        </div>
      </section>

      <section className="ds-section ds-components">
        <div className="ds-section-title">
          <span>03</span>
          <div>
            <Heading as="h2">Components</Heading>
            <p>
              Reusable controls use consistent radii, spacing, focus states, and accessible
              contrast.
            </p>
          </div>
        </div>
        <div className="component-grid">
          <div className="component-demo">
            <span className="demo-label">Buttons</span>
            <div className="button-showcase">
              <Button>Primary action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Delete</Button>
            </div>
          </div>
          <div className="component-demo">
            <span className="demo-label">Inputs</span>
            <Field label="Recipe title" value="Lemon & herb orzo" />
            <Field
              label="University email"
              placeholder="name@university.edu"
              error="Enter a valid university email."
            />
          </div>
        </div>
      </section>

      <section className="ds-section">
        <div className="ds-section-title">
          <span>04</span>
          <div>
            <Heading as="h2">Recipe card</Heading>
            <p>
              The core content unit balances appetising imagery, clear authorship, and scannable
              metadata.
            </p>
          </div>
        </div>
        <div className="ds-card-demo">
          <RecipeCard
            recipe={recipes[0]}
            onOpen={() => navigate("detail")}
            favourited={sampleFavourite}
            onFavourite={() => setSampleFavourite(!sampleFavourite)}
          />
          <div className="card-anatomy">
            <span>
              <b>1</b> 3:2 food photography
            </span>
            <span>
              <b>2</b> Category and save actions
            </span>
            <span>
              <b>3</b> Serif recipe title
            </span>
            <span>
              <b>4</b> Cook time and social proof
            </span>
          </div>
        </div>
      </section>
    </main>
  )
}

function DeleteDialog({
  title,
  pending,
  error,
  onCancel,
  onConfirm,
}: {
  title: string
  pending: boolean
  error: string
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-title">
      <div className="modal">
        <span className="danger-icon">
          <Icon name="trash" size={24} />
        </span>
        <h2 id="delete-title" className="modal-title">
          Delete this recipe?
        </h2>
        <p>
          This will permanently remove <strong>{title}</strong>. This action cannot be undone.
        </p>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <Button variant="secondary" onClick={onCancel} disabled={pending}>
            Keep recipe
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={pending}>
            {pending ? "Deleting…" : "Yes, delete"}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home")

  const [availableRecipes, setAvailableRecipes] = useState<Recipe[]>([])
  const [recipeRequest, setRecipeRequest] = useState({ search: "", page: 1 })
  const [recipePage, setRecipePage] = useState({ page: 0, pageSize: 12, totalCount: 0 })
  const [recipesLoading, setRecipesLoading] = useState(true)
  const [recipesError, setRecipesError] = useState<string | null>(null)

  useEffect(() => {
    const request = new AbortController()
    getRecipes(recipeRequest, request.signal)
      .then((result) => {
        if (request.signal.aborted) return
        const items = result.items.map(mapApiRecipe)
        setAvailableRecipes((current) =>
          recipeRequest.page === 1
            ? items
            : [
                ...current,
                ...items.filter((item) => !current.some((recipe) => recipe.id === item.id)),
              ],
        )
        setRecipePage({
          page: result.page,
          pageSize: result.pageSize,
          totalCount: result.totalCount,
        })
      })
      .catch(() => {
        if (!request.signal.aborted)
          setRecipesError("Couldn't load recipes. Check that the RecipeHub API is running.")
      })
      .finally(() => {
        if (!request.signal.aborted) setRecipesLoading(false)
      })
    return () => request.abort()
  }, [recipeRequest])

  const requestRecipes = (search: string, page: number) => {
    setRecipesLoading(true)
    setRecipesError(null)
    setRecipeRequest({ search, page })
    if (page === 1) {
      setAvailableRecipes([])
      setRecipePage({ page: 0, pageSize: 12, totalCount: 0 })
    }
  }
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe>(recipes[0])
  const [authUser, setAuthUser] = useState<UserProfile | null>(null)
  const [token, setToken] = useState(() => {
    const expiry = sessionStorage.getItem("recipehub-session-expiry")
    return expiry && Date.parse(expiry) > Date.now()
      ? sessionStorage.getItem("recipehub-session")
      : null
  })
  const loggedIn = authUser !== null
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null)
  const [dark, setDark] = useState(false)
  const [largeText, setLargeText] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [colourVision, setColourVision] = useState("default")
  const [toast, setToast] = useState("")
  const [owned, setOwned] = useState<OwnedRecipeDto[]>([])
  const [ownedStatus, setOwnedStatus] = useState({ loading: false, error: "" })
  const [ownedVersion, setOwnedVersion] = useState(0)
  const [favourites, setFavourites] = useState<Map<number, Recipe>>(new Map())
  const [favouriteStatus, setFavouriteStatus] = useState({ loading: false, error: "" })
  const [favouriteVersion, setFavouriteVersion] = useState(0)
  const favouritePending = useRef(false)
  const activeToken = useRef(token)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editingRecipe, setEditingRecipe] = useState<RecipeDetailDto | null>(null)
  const [editError, setEditError] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<OwnedRecipeDto | null>(null)
  const [deletePending, setDeletePending] = useState(false)
  const [deleteError, setDeleteError] = useState("")

  const clearSession = () => {
    activeToken.current = null
    sessionStorage.removeItem("recipehub-session")
    sessionStorage.removeItem("recipehub-session-expiry")
    setToken(null)
    setAuthUser(null)
    setProfilePhoto(null)
    setOwned([])
    setFavourites(new Map())
    setFavouriteStatus({ loading: false, error: "" })
    setDeleteTarget(null)
    setEditingRecipe(null)
  }

  useEffect(() => {
    if (!token || authUser) return
    const request = new AbortController()
    getCurrentUser(token, request.signal)
      .then((profile) => {
        if (request.signal.aborted) return
        setAuthUser(profile)
        setDark(profile.darkMode)
        setFavouriteStatus({ loading: true, error: "" })
      })
      .catch(() => {
        if (!request.signal.aborted) clearSession()
      })
    return () => request.abort()
  }, [token, authUser])

  useEffect(() => {
    if (!token || !loggedIn || screen !== "my-recipes") return
    const request = new AbortController()
    getMyRecipes(token, request.signal)
      .then((items) => {
        if (request.signal.aborted) return
        setOwned(items)
        setOwnedStatus({ loading: false, error: "" })
      })
      .catch(() => {
        if (!request.signal.aborted)
          setOwnedStatus({ loading: false, error: "Unable to load your recipes." })
      })
    return () => request.abort()
  }, [token, loggedIn, screen, ownedVersion])

  useEffect(() => {
    if (!token || !loggedIn) return
    const request = new AbortController()
    getFavourites(token, request.signal)
      .then((items) => {
        if (request.signal.aborted) return
        setFavourites(new Map(items.map((item) => [item.id, mapApiRecipe(item)])))
        setFavouriteStatus({ loading: false, error: "" })
      })
      .catch(() => {
        if (!request.signal.aborted)
          setFavouriteStatus({ loading: false, error: "Unable to load your favourites." })
      })
    return () => request.abort()
  }, [token, loggedIn, favouriteVersion])

  useEffect(() => {
    if (!token || screen !== "edit" || editingId === null) return
    const request = new AbortController()
    getRecipeById(editingId, token, request.signal)
      .then((recipe) => {
        if (!request.signal.aborted) setEditingRecipe(recipe)
      })
      .catch(() => {
        if (!request.signal.aborted) setEditError("Unable to load this recipe for editing.")
      })
    return () => request.abort()
  }, [token, screen, editingId])

  const navigate = (next: Screen) => {
    if (next === "my-recipes") setOwnedStatus({ loading: true, error: "" })
    setScreen(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  const openRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe)
    navigate("detail")
  }
  const handleAuthenticated = (
    profile: UserProfile,
    isRegistration: boolean,
    jwt: string,
    expiresAt: string,
  ) => {
    activeToken.current = jwt
    sessionStorage.setItem("recipehub-session", jwt)
    sessionStorage.setItem("recipehub-session-expiry", expiresAt)
    setToken(jwt)
    setAuthUser(profile)
    setDark(profile.darkMode)
    setFavouriteStatus({ loading: true, error: "" })
    showToast(
      isRegistration
        ? `Welcome to RecipeHub, ${profile.displayName}!`
        : `Welcome back, ${profile.displayName}!`,
      "my-recipes",
    )
  }
  const retryFavourites = () => {
    setFavouriteStatus({ loading: true, error: "" })
    setFavouriteVersion((current) => current + 1)
  }
  const toggleFavourite = async (recipe: Recipe) => {
    if (!token || !loggedIn) {
      navigate("login")
      return
    }
    if (favouriteStatus.error) {
      retryFavourites()
      return
    }
    const id = recipe.id
    if (id === undefined || favouriteStatus.loading || favouritePending.current) return
    const saved = !favourites.has(id)
    favouritePending.current = true
    try {
      await setRecipeFavourite(token, id, saved)
      if (activeToken.current !== token) return
      const updateCount = (item: Recipe) =>
        item.id === id && item.likes !== null
          ? { ...item, likes: Math.max(0, item.likes + (saved ? 1 : -1)) }
          : item
      setFavourites((current) => {
        const next = new Map(current)
        if (saved) next.set(id, updateCount(recipe))
        else next.delete(id)
        return next
      })
      setAvailableRecipes((current) => current.map(updateCount))
      setSelectedRecipe(updateCount)
    } catch {
      if (activeToken.current === token) {
        setFavouriteStatus({
          loading: false,
          error: "Unable to update your favourites. Try again.",
        })
      }
    } finally {
      favouritePending.current = false
    }
  }
  const showToast = (message: string, next: Screen) => {
    setToast(message)
    navigate(next)
    window.setTimeout(() => setToast(""), 2600)
  }
  const authScreen = screen === "login" || screen === "register"
  return (
    <div
      className={`app ${dark ? "dark" : ""} ${largeText ? "large-text" : ""} ${highContrast ? "high-contrast" : ""} ${colourVision === "friendly" ? "colour-friendly" : ""}`}
    >
      {!authScreen && (
        <Header
          screen={screen}
          navigate={navigate}
          loggedIn={loggedIn}
          darkMode={dark}
          onToggleDarkMode={() => setDark((current) => !current)}
          profilePhoto={profilePhoto}
          user={authUser}
        />
      )}
      {screen === "home" && (
        <Home
          availableRecipes={availableRecipes}
          recipesLoading={recipesLoading}
          recipesError={recipesError}
          searchTerm={recipeRequest.search}
          searchRecipes={(term) => requestRecipes(term, 1)}
          totalRecipes={recipePage.totalCount}
          hasMoreRecipes={recipePage.page * recipePage.pageSize < recipePage.totalCount}
          loadMoreRecipes={() => requestRecipes(recipeRequest.search, recipePage.page + 1)}
          openRecipe={openRecipe}
          favourites={favourites}
          toggleFavourite={toggleFavourite}
        />
      )}
      {authScreen && (
        <button
          className="auth-theme-toggle theme-toggle"
          type="button"
          onClick={() => setDark((current) => !current)}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          title={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
          <Icon name={dark ? "sun" : "moon"} size={20} />
        </button>
      )}
      {screen === "login" && (
        <Auth key="login" mode="login" navigate={navigate} onAuthenticated={handleAuthenticated} />
      )}
      {screen === "register" && (
        <Auth
          key="register"
          mode="register"
          navigate={navigate}
          onAuthenticated={handleAuthenticated}
        />
      )}
      {screen === "detail" && (
        <RecipeDetail
          key={selectedRecipe.id ?? selectedRecipe.title}
          recipe={selectedRecipe}
          loggedIn={loggedIn}
          user={authUser}
          navigate={navigate}
          token={token}
          favourite={selectedRecipe.id !== undefined && favourites.has(selectedRecipe.id)}
          toggleFavourite={() => toggleFavourite(selectedRecipe)}
          liked={selectedRecipe.id !== undefined && favourites.has(selectedRecipe.id)}
          toggleLike={() => toggleFavourite(selectedRecipe)}
        />
      )}
      {screen === "my-recipes" && loggedIn && (
        <MyRecipes
          navigate={navigate}
          owned={owned}
          loading={ownedStatus.loading}
          error={ownedStatus.error}
          retry={() => {
            setOwnedStatus({ loading: true, error: "" })
            setOwnedVersion((current) => current + 1)
          }}
          onEdit={(recipe) => {
            setEditingId(recipe.id)
            setEditingRecipe(null)
            setEditError("")
            navigate("edit")
          }}
          onDelete={(recipe) => {
            setDeleteTarget(recipe)
            setDeleteError("")
          }}
        />
      )}
      {screen === "create" && token && (
        <RecipeEditor
          navigate={navigate}
          onSave={async (recipe) => {
            await saveRecipe(token, recipe)
            if (activeToken.current !== token) return
            requestRecipes(recipeRequest.search, 1)
            showToast(
              recipe.isPublic
                ? "Your recipe has been published."
                : "Your private recipe has been saved.",
              "my-recipes",
            )
          }}
        />
      )}
      {screen === "edit" &&
        token &&
        (editingRecipe ? (
          <RecipeEditor
            key={editingRecipe.id}
            recipe={editingRecipe}
            navigate={navigate}
            onSave={async (recipe) => {
              const saved = await saveRecipe(token, recipe, editingRecipe.id)
              if (activeToken.current !== token) return
              setFavourites((current) =>
                current.has(saved.id)
                  ? new Map(current).set(saved.id, mapApiRecipe(saved))
                  : current,
              )
              requestRecipes(recipeRequest.search, 1)
              showToast("Recipe changes saved.", "my-recipes")
            }}
          />
        ) : (
          <main className="page-shell dashboard">
            <Button onClick={() => navigate("my-recipes")}>Back to My recipes</Button>
            {editError ? <p role="alert">{editError}</p> : <p role="status">Loading recipe…</p>}
          </main>
        ))}
      {screen === "settings" && authUser && (
        <Settings
          navigate={navigate}
          largeText={largeText}
          setLargeText={setLargeText}
          highContrast={highContrast}
          setHighContrast={setHighContrast}
          darkMode={dark}
          setDarkMode={setDark}
          colourVision={colourVision}
          setColourVision={setColourVision}
          profilePhoto={profilePhoto}
          setProfilePhoto={setProfilePhoto}
          user={authUser}
          onLogout={() => {
            clearSession()
            showToast("You have logged out.", "home")
          }}
          onSave={async (profile) => {
            if (!token) throw new Error("Please sign in again.")
            await updateProfile(token, profile)
            if (activeToken.current === token) setAuthUser({ ...authUser, ...profile })
          }}
          onDelete={async (password) => {
            if (!token) throw new Error("Please sign in again.")
            await deleteAccount(token, password)
            if (activeToken.current !== token) return
            clearSession()
            requestRecipes(recipeRequest.search, 1)
            showToast("Your account has been deleted.", "home")
          }}
        />
      )}
      {screen === "favourites" && (
        <Favourites
          loading={favouriteStatus.loading || (!!token && !loggedIn)}
          error={favouriteStatus.error}
          retry={retryFavourites}
          openRecipe={openRecipe}
          favourites={favourites}
          toggleFavourite={toggleFavourite}
        />
      )}
      {screen === "design-system" && <DesignSystem navigate={navigate} />}
      {screen !== "favourites" && favouriteStatus.error && (
        <div className="toast" role="alert">
          {favouriteStatus.error}
        </div>
      )}
      {deleteTarget && token && (
        <DeleteDialog
          title={deleteTarget.title}
          pending={deletePending}
          error={deleteError}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={async () => {
            if (deletePending) return
            setDeletePending(true)
            setDeleteError("")
            try {
              await deleteRecipe(token, deleteTarget.id)
              if (activeToken.current !== token) return
              setDeleteTarget(null)
              setOwned((current) => current.filter((recipe) => recipe.id !== deleteTarget.id))
              setFavourites((current) => {
                const next = new Map(current)
                next.delete(deleteTarget.id)
                return next
              })
              requestRecipes(recipeRequest.search, 1)
              showToast("Recipe deleted.", "my-recipes")
              setOwnedVersion((current) => current + 1)
            } catch (error) {
              if (activeToken.current === token)
                setDeleteError(
                  error instanceof Error ? error.message : "Unable to delete the recipe.",
                )
            } finally {
              setDeletePending(false)
            }
          }}
        />
      )}
      {toast && (
        <div className="toast">
          <Icon name="check" /> {toast}
        </div>
      )}
    </div>
  )
}
