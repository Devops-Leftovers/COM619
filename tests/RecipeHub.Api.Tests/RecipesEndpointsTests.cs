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

using System.Net;
using System.Net.Http.Json;

using Microsoft.Extensions.DependencyInjection;

using RecipeHub.Api.Contracts.Recipes;
using RecipeHub.Core.Entities;
using RecipeHub.Infrastructure.Data;

namespace RecipeHub.Api.Tests
{
    public class RecipesEndpointsTests : IClassFixture<CustomWebApplicationFactory>
    {
        private readonly CustomWebApplicationFactory _factory;
        private readonly HttpClient _client;

        public RecipesEndpointsTests(CustomWebApplicationFactory factory)
        {
            _factory = factory;
            _client = factory.CreateClient();
        }

        [Fact]
        public async Task List_ReturnsSeededPublicRecipes()
        {
            var result = await _client.GetFromJsonAsync<PagedResult<RecipeSummaryDto>>("/api/recipes");

            Assert.NotNull(result);
            Assert.True(result!.TotalCount >= 6);
            Assert.Contains(result.Items, r => r.Title == "Creamy tomato rigatoni");
        }

        [Fact]
        public async Task List_SearchByTitle_ReturnsMatchingRecipe()
        {
            var result = await _client.GetFromJsonAsync<PagedResult<RecipeSummaryDto>>("/api/recipes?search=lentil");

            var recipe = Assert.Single(result!.Items);
            Assert.Equal("Golden lentil soup", recipe.Title);
        }

        [Fact]
        public async Task List_SearchByAuthor_ReturnsTheirRecipes()
        {
            var result = await _client.GetFromJsonAsync<PagedResult<RecipeSummaryDto>>("/api/recipes?search=Maya");

            var recipe = Assert.Single(result!.Items);
            Assert.Equal("Maya Chen", recipe.AuthorName);
        }

        [Fact]
        public async Task List_WithPageSize_ReturnsOnePage()
        {
            var result = await _client.GetFromJsonAsync<PagedResult<RecipeSummaryDto>>("/api/recipes?page=1&pageSize=2");

            Assert.Equal(2, result!.Items.Count);
            Assert.Equal(2, result.PageSize);
            Assert.True(result.TotalCount >= 6);
        }

        [Fact]
        public async Task Detail_ReturnsIngredientsAndStepsInOrder()
        {
            var recipe = await _client.GetFromJsonAsync<RecipeDetailDto>("/api/recipes/1");

            Assert.NotNull(recipe);
            Assert.Equal("Creamy tomato rigatoni", recipe!.Title);
            Assert.Equal("Maya Chen", recipe.AuthorName);
            Assert.Equal(8, recipe.Ingredients.Count);
            Assert.Equal("Rigatoni pasta", recipe.Ingredients[0].Name);
            Assert.Equal(new[] { 1, 2, 3, 4, 5 }, recipe.Steps.Select(s => s.StepNumber));
        }

        [Fact]
        public async Task Detail_UnknownId_ReturnsNotFound()
        {
            var response = await _client.GetAsync("/api/recipes/999999");

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task Detail_PrivateRecipe_IsHiddenFromGuests()
        {
            // Arrange: add a private recipe directly to the test database
            int privateId;
            using (var scope = _factory.Services.CreateScope())
            {
                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                var recipe = new Recipe
                {
                    AuthorId = "seed-maya",
                    Title = "Secret family recipe",
                    CookingTimeMinutes = 10,
                    Servings = 1,
                    IsPublic = false
                };
                db.Recipes.Add(recipe);
                await db.SaveChangesAsync();
                privateId = recipe.Id;
            }

            // Act: a guest (no token) asks for it
            var detail = await _client.GetAsync($"/api/recipes/{privateId}");
            var list = await _client.GetFromJsonAsync<PagedResult<RecipeSummaryDto>>("/api/recipes?search=Secret");

            // Assert: not visible in detail or list
            Assert.Equal(HttpStatusCode.NotFound, detail.StatusCode);
            Assert.Empty(list!.Items);
        }
    }
}