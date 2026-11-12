// Copyright 2026 COM619 RecipeHub Team
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

namespace RecipeHub.Api.Contracts.Recipes
{
    public record RecipeSummaryDto(
        int Id,
        string Title,
        string? Description,
        int CookingTimeMinutes,
        int Servings,
        string? PhotoUrl,
        string AuthorName);

    public record IngredientDto(string Name, decimal? Amount, string? Unit);

    public record StepDto(int StepNumber, string Instruction);

    public record RecipeDetailDto(
        int Id,
        string Title,
        string? Description,
        int CookingTimeMinutes,
        int Servings,
        string? PhotoUrl,
        bool IsPublic,
        string AuthorId,
        string AuthorName,
        DateTime CreatedAt,
        IReadOnlyList<IngredientDto> Ingredients,
        IReadOnlyList<StepDto> Steps);

    public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount);
}