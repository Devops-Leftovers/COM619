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

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

using RecipeHub.Api.Contracts.Recipes;
using RecipeHub.Core.Entities;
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
                    x.AuthorName,
                    db.Favourites.Count(f => f.RecipeId == x.Recipe.Id)))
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

            // Private recipes are only visible to their author.
            if (recipe is null || (!recipe.IsPublic && recipe.AuthorId != CurrentUserId))
                return NotFound();

            var authorName = await db.Users
                .Where(u => u.Id == recipe.AuthorId)
                .Select(u => u.DisplayName)
                .FirstOrDefaultAsync() ?? "Unknown";

            var likeCount = await db.Favourites.CountAsync(f => f.RecipeId == recipe.Id);
            return Ok(ToDetailDto(recipe, authorName, likeCount));
        }

        // GET /api/recipes/mine
        [Authorize]
        [HttpGet("mine")]
        public async Task<ActionResult<IReadOnlyList<MyRecipeDto>>> GetMyRecipes()
        {
            var userId = CurrentUserId;

            var recipes = await db.Recipes
                .AsNoTracking()
                .Where(r => r.AuthorId == userId)
                .OrderByDescending(r => r.UpdatedAt)
                .Select(r => new MyRecipeDto(
                    r.Id, r.Title, r.CookingTimeMinutes, r.PhotoUrl, r.IsPublic, r.UpdatedAt,
                    db.Favourites.Count(f => f.RecipeId == r.Id)))
                .ToListAsync();

            return Ok(recipes);
        }

        // POST /api/recipes
        [Authorize]
        [HttpPost]
        public async Task<ActionResult<RecipeDetailDto>> CreateRecipe(SaveRecipeRequest request)
        {
            var user = await db.Users.FindAsync(CurrentUserId);
            if (user is null)
                return Unauthorized();

            var recipe = new Recipe { AuthorId = user.Id, CreatedAt = DateTime.UtcNow };
            Apply(request, recipe);

            db.Recipes.Add(recipe);
            await db.SaveChangesAsync();

            return CreatedAtAction(nameof(GetRecipe), new { id = recipe.Id },
                ToDetailDto(recipe, user.DisplayName, 0));
        }

        // PUT /api/recipes/5
        [Authorize]
        [HttpPut("{id:int}")]
        public async Task<ActionResult<RecipeDetailDto>> UpdateRecipe(int id, SaveRecipeRequest request)
        {
            var recipe = await db.Recipes
                .Include(r => r.Ingredients)
                .Include(r => r.Steps)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (recipe is null || (!recipe.IsPublic && recipe.AuthorId != CurrentUserId))
                return NotFound();
            if (recipe.AuthorId != CurrentUserId)
                return Forbid();

            Apply(request, recipe);
            await db.SaveChangesAsync();

            var authorName = await db.Users
                .Where(u => u.Id == recipe.AuthorId)
                .Select(u => u.DisplayName)
                .FirstAsync();

            var likeCount = await db.Favourites.CountAsync(f => f.RecipeId == recipe.Id);
            return Ok(ToDetailDto(recipe, authorName, likeCount));
        }

        // DELETE /api/recipes/5
        [Authorize]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteRecipe(int id)
        {
            var recipe = await db.Recipes.FirstOrDefaultAsync(r => r.Id == id);

            if (recipe is null || (!recipe.IsPublic && recipe.AuthorId != CurrentUserId))
                return NotFound();
            if (recipe.AuthorId != CurrentUserId)
                return Forbid();

            db.Recipes.Remove(recipe);
            await db.SaveChangesAsync();

            return NoContent();
        }

        private string? CurrentUserId =>
            User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");

        private static RecipeDetailDto ToDetailDto(Recipe recipe, string authorName, int likeCount) => new(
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
                .Select(s => new StepDto(s.StepNumber, s.Instruction)).ToList(),
            likeCount);

        // Copies the request onto the entity. Used by both create and update.
        private static void Apply(SaveRecipeRequest request, Recipe recipe)
        {
            recipe.Title = request.Title.Trim();
            recipe.Description = request.Description?.Trim();
            recipe.CookingTimeMinutes = request.CookingTimeMinutes;
            recipe.Servings = request.Servings;
            recipe.PhotoUrl = request.PhotoUrl;
            recipe.IsPublic = request.IsPublic;
            recipe.UpdatedAt = DateTime.UtcNow;

            recipe.Ingredients.Clear();
            recipe.Ingredients.AddRange(request.Ingredients.Select((i, index) => new Ingredient
            {
                Name = i.Name.Trim(),
                Amount = i.Amount,
                Unit = i.Unit?.Trim(),
                SortOrder = index
            }));

            recipe.Steps.Clear();
            recipe.Steps.AddRange(request.Steps.Select((text, index) => new Step
            {
                StepNumber = index + 1,
                Instruction = text.Trim()
            }));
        }
    }
}