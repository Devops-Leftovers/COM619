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

using System.Security.Claims;

using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

using RecipeHub.Api.Contracts.Recipes;
using RecipeHub.Infrastructure.Data;

namespace RecipeHub.Api.Controllers
{
    [ApiController]
    [Route("api/recipes")]
    public class RecipesController(AppDbContext db) : ControllerBase
    {
        // GET /api/recipes?search=pasta&page=1&pageSize=12
        [HttpGet]
        public async Task<ActionResult<PagedResult<RecipeSummaryDto>>> GetRecipes(
            [FromQuery] string? search,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 12)
        {
            page = Math.Max(page, 1);
            pageSize = Math.Clamp(pageSize, 1, 50);

            var query =
                from r in db.Recipes.AsNoTracking()
                join u in db.Users on r.AuthorId equals u.Id
                where r.IsPublic
                select new { Recipe = r, AuthorName = u.DisplayName };

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(x =>
                    x.Recipe.Title.Contains(term) ||
                    (x.Recipe.Description != null && x.Recipe.Description.Contains(term)) ||
                    x.AuthorName.Contains(term));
            }

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderByDescending(x => x.Recipe.CreatedAt)
                .ThenBy(x => x.Recipe.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new RecipeSummaryDto(
                    x.Recipe.Id,
                    x.Recipe.Title,
                    x.Recipe.Description,
                    x.Recipe.CookingTimeMinutes,
                    x.Recipe.Servings,
                    x.Recipe.PhotoUrl,
                    x.AuthorName))
                .ToListAsync();

            return Ok(new PagedResult<RecipeSummaryDto>(items, page, pageSize, totalCount));
        }

        // GET /api/recipes/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<RecipeDetailDto>> GetRecipe(int id)
        {
            var recipe = await db.Recipes
                .AsNoTracking()
                .Include(r => r.Ingredients)
                .Include(r => r.Steps)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (recipe is null)
                return NotFound();

            // Private recipes are only visible to their author.
            var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
            if (!recipe.IsPublic && recipe.AuthorId != currentUserId)
                return NotFound();

            var authorName = await db.Users
                .Where(u => u.Id == recipe.AuthorId)
                .Select(u => u.DisplayName)
                .FirstOrDefaultAsync() ?? "Unknown";

            return Ok(new RecipeDetailDto(
                recipe.Id,
                recipe.Title,
                recipe.Description,
                recipe.CookingTimeMinutes,
                recipe.Servings,
                recipe.PhotoUrl,
                recipe.IsPublic,
                recipe.AuthorId,
                authorName,
                recipe.CreatedAt,
                recipe.Ingredients.OrderBy(i => i.SortOrder)
                    .Select(i => new IngredientDto(i.Name, i.Amount, i.Unit)).ToList(),
                recipe.Steps.OrderBy(s => s.StepNumber)
                    .Select(s => new StepDto(s.StepNumber, s.Instruction)).ToList()));
        }
    }
}