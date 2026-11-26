import { apiUrl } from "./url"

export interface RecipeSummaryDto {
  id: number
  title: string
  description: string | null
  cookingTimeMinutes: number
  servings: number
  photoUrl: string | null
  authorName: string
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

export async function getRecipeById(id: number): Promise<RecipeDetailDto> {
  const response = await fetch(apiUrl(`/api/recipes/${id}`))

  if (!response.ok) {
    throw new Error(`Failed to fetch recipe ${id}: ${response.status}`)
  }

  return response.json()
}
