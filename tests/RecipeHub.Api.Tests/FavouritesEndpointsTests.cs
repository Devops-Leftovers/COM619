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
using System.Net.Http.Headers;
using System.Net.Http.Json;

using RecipeHub.Api.Contracts.Auth;
using RecipeHub.Api.Contracts.Recipes;

namespace RecipeHub.Api.Tests
{
    public class FavouritesEndpointsTests(CustomWebApplicationFactory factory)
        : IClassFixture<CustomWebApplicationFactory>
    {
        // Registers a new user and returns a client that sends their token.
        private async Task<HttpClient> CreateUserClientAsync()
        {
            var client = factory.CreateClient();
            var response = await client.PostAsJsonAsync("/api/auth/register", new RegisterRequest
            {
                DisplayName = "Fan Test",
                Email = $"fan-{Guid.NewGuid():N}@recipehub.test",
                Password = "Password1",
                ConfirmPassword = "Password1"
            });
            var auth = await response.Content.ReadFromJsonAsync<AuthResponse>();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth!.Token);
            return client;
        }

        private static async Task<int> CreateRecipeAsync(HttpClient client, bool isPublic = true)
        {
            var response = await client.PostAsJsonAsync("/api/recipes", new SaveRecipeRequest
            {
                Title = "Likeable soup",
                CookingTimeMinutes = 10,
                Servings = 1,
                IsPublic = isPublic,
                Ingredients = [new SaveIngredientRequest { Name = "Water" }],
                Steps = ["Boil"]
            });
            response.EnsureSuccessStatusCode();
            return (await response.Content.ReadFromJsonAsync<RecipeDetailDto>())!.Id;
        }

        [Fact]
        public async Task Favourite_WithoutToken_ReturnsUnauthorized()
        {
            var response = await factory.CreateClient().PostAsync("/api/recipes/1/favourite", null);

            Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        }

        [Fact]
        public async Task AddFavourite_AppearsInMyFavourites()
        {
            var client = await CreateUserClientAsync();

            var response = await client.PostAsync("/api/recipes/1/favourite", null);

            Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
            var favourites = await client.GetFromJsonAsync<List<RecipeSummaryDto>>("/api/favourites");
            Assert.Equal(1, Assert.Single(favourites!).Id);
        }

        [Fact]
        public async Task AddFavourite_Twice_IsCountedOnce()
        {
            var client = await CreateUserClientAsync();
            var recipeId = await CreateRecipeAsync(client);

            await client.PostAsync($"/api/recipes/{recipeId}/favourite", null);
            await client.PostAsync($"/api/recipes/{recipeId}/favourite", null);

            var recipe = await client.GetFromJsonAsync<RecipeDetailDto>($"/api/recipes/{recipeId}");
            Assert.Equal(1, recipe!.LikeCount);
        }

        [Fact]
        public async Task LikeCount_CountsDifferentUsers()
        {
            var author = await CreateUserClientAsync();
            var fan = await CreateUserClientAsync();
            var recipeId = await CreateRecipeAsync(author);

            await author.PostAsync($"/api/recipes/{recipeId}/favourite", null);
            await fan.PostAsync($"/api/recipes/{recipeId}/favourite", null);

            var recipe = await fan.GetFromJsonAsync<RecipeDetailDto>($"/api/recipes/{recipeId}");
            Assert.Equal(2, recipe!.LikeCount);
        }

        [Fact]
        public async Task RemoveFavourite_RemovesItFromMyFavourites()
        {
            var client = await CreateUserClientAsync();
            await client.PostAsync("/api/recipes/2/favourite", null);

            var response = await client.DeleteAsync("/api/recipes/2/favourite");

            Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
            var favourites = await client.GetFromJsonAsync<List<RecipeSummaryDto>>("/api/favourites");
            Assert.Empty(favourites!);
        }

        [Fact]
        public async Task AddFavourite_UnknownRecipe_ReturnsNotFound()
        {
            var client = await CreateUserClientAsync();

            var response = await client.PostAsync("/api/recipes/999999/favourite", null);

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task AddFavourite_AnotherUsersPrivateRecipe_ReturnsNotFound()
        {
            var author = await CreateUserClientAsync();
            var other = await CreateUserClientAsync();
            var recipeId = await CreateRecipeAsync(author, isPublic: false);

            var response = await other.PostAsync($"/api/recipes/{recipeId}/favourite", null);

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }
    }
}