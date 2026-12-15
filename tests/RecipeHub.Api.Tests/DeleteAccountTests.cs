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
    public class DeleteAccountTests(CustomWebApplicationFactory factory)
        : IClassFixture<CustomWebApplicationFactory>
    {
        private const string Password = "Password1";

        private async Task<(HttpClient Client, string Email)> CreateUserClientAsync()
        {
            var email = $"leaver-{Guid.NewGuid():N}@recipehub.test";
            var client = factory.CreateClient();
            var response = await client.PostAsJsonAsync("/api/auth/register", new RegisterRequest
            {
                DisplayName = "Leaving User",
                Email = email,
                Password = Password,
                ConfirmPassword = Password
            });
            var auth = await response.Content.ReadFromJsonAsync<AuthResponse>();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth!.Token);
            return (client, email);
        }

        private static Task<HttpResponseMessage> DeleteAccountAsync(HttpClient client, string password) =>
            client.SendAsync(new HttpRequestMessage(HttpMethod.Delete, "/api/auth/me")
            {
                Content = JsonContent.Create(new DeleteAccountRequest { Password = password })
            });

        [Fact]
        public async Task Delete_WithoutToken_ReturnsUnauthorized()
        {
            var response = await DeleteAccountAsync(factory.CreateClient(), Password);

            Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        }

        [Fact]
        public async Task Delete_WithWrongPassword_ReturnsBadRequest_AndKeepsAccount()
        {
            var (client, _) = await CreateUserClientAsync();

            var response = await DeleteAccountAsync(client, "WrongPassword1");

            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            var me = await client.GetAsync("/api/auth/me");
            Assert.Equal(HttpStatusCode.OK, me.StatusCode);
        }

        [Fact]
        public async Task Delete_RemovesUserRecipesAndFavourites()
        {
            var (client, email) = await CreateUserClientAsync();

            var created = await client.PostAsJsonAsync("/api/recipes", new SaveRecipeRequest
            {
                Title = "Soon gone",
                CookingTimeMinutes = 5,
                Servings = 1,
                IsPublic = true,
                Ingredients = [new SaveIngredientRequest { Name = "Air" }],
                Steps = ["Wait"]
            });
            var recipeId = (await created.Content.ReadFromJsonAsync<RecipeDetailDto>())!.Id;

            await client.PostAsync("/api/recipes/3/favourite", null);
            var before = await client.GetFromJsonAsync<RecipeDetailDto>("/api/recipes/3");

            var response = await DeleteAccountAsync(client, Password);

            Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);

            // The old token no longer works.
            Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/auth/me")).StatusCode);

            // The user can't log in again.
            var login = await factory.CreateClient()
                .PostAsJsonAsync("/api/auth/login", new LoginRequest(email, Password));
            Assert.Equal(HttpStatusCode.Unauthorized, login.StatusCode);

            // Their recipe is gone, and their like was removed from someone else's recipe.
            var guest = factory.CreateClient();
            Assert.Equal(HttpStatusCode.NotFound, (await guest.GetAsync($"/api/recipes/{recipeId}")).StatusCode);
            var after = await guest.GetFromJsonAsync<RecipeDetailDto>("/api/recipes/3");
            Assert.Equal(before!.LikeCount - 1, after!.LikeCount);
        }
    }
}