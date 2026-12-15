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

using System.ComponentModel.DataAnnotations;

namespace RecipeHub.Api.Contracts.Recipes
{
    public record RecipeSummaryDto(
        int Id,
        string Title,
        string? Description,
        int CookingTimeMinutes,
        int Servings,
        string? PhotoUrl,
        string AuthorName,
        int LikeCount);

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
        IReadOnlyList<StepDto> Steps,
        int LikeCount);

    public record MyRecipeDto(
        int Id,
        string Title,
        int CookingTimeMinutes,
        string? PhotoUrl,
        bool IsPublic,
        DateTime UpdatedAt,
        int LikeCount);

    public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount);

    public class SaveRecipeRequest
    {
        [Required, MaxLength(200)]
        public string Title { get; set; } = "";

        [MaxLength(2000)]
        public string? Description { get; set; }

        [Range(1, 1440)]
        public int CookingTimeMinutes { get; set; }

        [Range(1, 50)]
        public int Servings { get; set; }

        [MaxLength(500), Url]
        public string? PhotoUrl { get; set; }

        public bool IsPublic { get; set; }

        [MinLength(1)]
        public List<SaveIngredientRequest> Ingredients { get; set; } = new();

        [MinLength(1)]
        public List<string> Steps { get; set; } = new();
    }

    public class SaveIngredientRequest
    {
        [Required, MaxLength(200)]
        public string Name { get; set; } = "";

        [Range(0, 100000)]
        public decimal? Amount { get; set; }

        [MaxLength(50)]
        public string? Unit { get; set; }
    }
}