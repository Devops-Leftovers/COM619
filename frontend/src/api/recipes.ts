import { apiUrl } from "./url"

export interface RecipeSummaryDto {
  id: number
  title: string
  description: string | null
  cookingTimeMinutes: number
  servings: number
  photoUrl: string | null
  authorName: string
  likeCount?: number
}

export interface IngredientDto {
  name: string
  amount: number | null
  unit: string | null
}

export interface StepDto {
  stepNumber: number
  instruction: string
}

export interface RecipeDetailDto extends RecipeSummaryDto {
  isPublic: boolean
  authorId: string
  createdAt: string
  ingredients: IngredientDto[]
  steps: StepDto[]
}

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
}

export async function getRecipes(
  { search, page }: { search: string; page: number },
  signal?: AbortSignal,
): Promise<PagedResult<RecipeSummaryDto>> {
  const query = new URLSearchParams({ page: String(page) })
  if (search) query.set("search", search)
  const response = await fetch(apiUrl(`/api/recipes?${query}`), { signal })

  if (!response.ok) {
    throw new Error(`Failed to fetch recipes: ${response.status}`)
  }

  return response.json()
}

export interface SaveRecipeRequest {
  title: string
  description: string | null
  cookingTimeMinutes: number
  servings: number
  photoUrl: string | null
  isPublic: boolean
  ingredients: IngredientDto[]
  steps: string[]
}

async function recipeRequest(path: string, action: string, options: RequestInit) {
  const response = await fetch(apiUrl(`/api/recipes${path}`), options).catch(() => {
    throw new Error("Unable to reach RecipeHub. Please try again.")
  })
  if (!response.ok) {
    const problem = await response.json().catch(() => null)
    const errors = Object.values(problem?.errors ?? {})
      .flat()
      .filter((message): message is string => typeof message === "string")
    throw new Error(errors.join(" ") || `Unable to ${action} (${response.status}).`)
  }
  return response
}

export async function getRecipeById(
  id: number,
  token?: string,
  signal?: AbortSignal,
): Promise<RecipeDetailDto> {
  const response = await recipeRequest(`/${id}`, "load the recipe", {
    signal,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })
  return response.json()
}

export async function saveRecipe(
  token: string,
  recipe: SaveRecipeRequest,
  id?: number,
): Promise<RecipeDetailDto> {
  const response = await recipeRequest(id === undefined ? "" : `/${id}`, "save the recipe", {
    method: id === undefined ? "POST" : "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(recipe),
  })
  return response.json()
}

export async function deleteRecipe(token: string, id: number): Promise<void> {
  await recipeRequest(`/${id}`, "delete the recipe", {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
}

export interface OwnedRecipeDto extends RecipeSummaryDto {
  isPublic: boolean
  updatedAt: string | null
}

export async function getMyRecipes(token: string, signal: AbortSignal): Promise<OwnedRecipeDto[]> {
  const response = await recipeRequest("/mine", "load your recipes", {
    signal,
    headers: { Authorization: `Bearer ${token}` },
  })
  return response.json()
}

export async function getFavourites(
  token: string,
  signal: AbortSignal,
): Promise<RecipeSummaryDto[]> {
  const response = await fetch(apiUrl("/api/favourites"), {
    signal,
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error("Unable to load your favourites.")
  return response.json()
}

export async function setRecipeFavourite(token: string, id: number, saved: boolean): Promise<void> {
  await recipeRequest(`/${id}/favourite`, "update the favourite", {
    method: saved ? "POST" : "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
}
