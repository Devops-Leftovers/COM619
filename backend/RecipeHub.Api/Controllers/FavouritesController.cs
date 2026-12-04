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
    [Authorize]   // every endpoint here needs a logged-in user
    public class FavouritesController(AppDbContext db) : ControllerBase
    {
        // GET /api/favourites
        [HttpGet("api/favourites")]
        public async Task<ActionResult<IReadOnlyList<RecipeSummaryDto>>> GetFavourites()
        {
            var userId = CurrentUserId;

            var items = await (
                from f in db.Favourites.AsNoTracking()
                join r in db.Recipes on f.RecipeId equals r.Id
                join u in db.Users on r.AuthorId equals u.Id
                where f.UserId == userId && (r.IsPublic || r.AuthorId == userId)
                orderby f.CreatedAt descending
                select new RecipeSummaryDto(
                    r.Id, r.Title, r.Description, r.CookingTimeMinutes, r.Servings, r.PhotoUrl, u.DisplayName,
                    db.Favourites.Count(x => x.RecipeId == r.Id)))
                .ToListAsync();

            return Ok(items);
        }

        // POST /api/recipes/5/favourite
        [HttpPost("api/recipes/{id:int}/favourite")]
        public async Task<IActionResult> AddFavourite(int id)
        {
            var userId = CurrentUserId!;

            var recipe = await db.Recipes.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id);
            if (recipe is null || (!recipe.IsPublic && recipe.AuthorId != userId))
                return NotFound();

            var alreadySaved = await db.Favourites.AnyAsync(f => f.UserId == userId && f.RecipeId == id);
            if (!alreadySaved)
            {
                db.Favourites.Add(new Favourite { UserId = userId, RecipeId = id });
                await db.SaveChangesAsync();
            }

            return NoContent();
        }

        // DELETE /api/recipes/5/favourite
        [HttpDelete("api/recipes/{id:int}/favourite")]
        public async Task<IActionResult> RemoveFavourite(int id)
        {
            var favourite = await db.Favourites.FindAsync(CurrentUserId, id);
            if (favourite is not null)
            {
                db.Favourites.Remove(favourite);
                await db.SaveChangesAsync();
            }

            return NoContent();
        }

        private string? CurrentUserId =>
            User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
    }
}