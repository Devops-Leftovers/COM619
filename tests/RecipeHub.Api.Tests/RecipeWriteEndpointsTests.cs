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

using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

using RecipeHub.Api.Contracts.Auth;
using RecipeHub.Api.Contracts.Recipes;

namespace RecipeHub.Api.Tests
{
    public class RecipeWriteEndpointsTests(CustomWebApplicationFactory factory)
        : IClassFixture<CustomWebApplicationFactory>
    {
        // Registers a new user and returns a client that sends their token.
        private async Task<HttpClient> CreateUserClientAsync()
        {
            var client = factory.CreateClient();
            var response = await client.PostAsJsonAsync("/api/auth/register", new RegisterRequest
            {
                DisplayName = "Chef Test",
                Email = $"chef-{Guid.NewGuid():N}@recipehub.test",
                Password = "Password1",
                ConfirmPassword = "Password1"
            });
            var auth = await response.Content.ReadFromJsonAsync<AuthResponse>();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth!.Token);
            return client;
        }

        private static SaveRecipeRequest ValidRecipe(string title = "Test pancakes", bool isPublic = true) => new()
        {
            Title = title,
            Description = "Fluffy pancakes",
            CookingTimeMinutes = 20,
            Servings = 2,
            IsPublic = isPublic,
            Ingredients =
            [
                new SaveIngredientRequest { Name = "Flour", Amount = 200, Unit = "g" },
                new SaveIngredientRequest { Name = "Milk", Amount = 300, Unit = "ml" }
            ],
            Steps = ["Mix everything", "Fry in a pan"]
        };

        private static async Task<RecipeDetailDto> CreateAsync(HttpClient client, SaveRecipeRequest request)
        {
            var response = await client.PostAsJsonAsync("/api/recipes", request);
            response.EnsureSuccessStatusCode();
            return (await response.Content.ReadFromJsonAsync<RecipeDetailDto>())!;
        }

        [Fact]
        public async Task Create_WithoutToken_ReturnsUnauthorized()
        {
            var response = await factory.CreateClient().PostAsJsonAsync("/api/recipes", ValidRecipe());

            Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        }

        [Fact]
        public async Task Create_WithValidData_ReturnsCreatedWithStepsInOrder()
        {
            var client = await CreateUserClientAsync();

            var response = await client.PostAsJsonAsync("/api/recipes", ValidRecipe());

            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
            Assert.NotNull(response.Headers.Location);
            var recipe = await response.Content.ReadFromJsonAsync<RecipeDetailDto>();
            Assert.Equal("Test pancakes", recipe!.Title);
            Assert.Equal("Chef Test", recipe.AuthorName);
            Assert.Equal(["Flour", "Milk"], recipe.Ingredients.Select(i => i.Name));
            Assert.Equal([1, 2], recipe.Steps.Select(s => s.StepNumber));
        }

        [Fact]
        public async Task Create_WithoutIngredients_ReturnsBadRequest()
        {
            var client = await CreateUserClientAsync();
            var request = ValidRecipe();
            request.Ingredients = [];

            var response = await client.PostAsJsonAsync("/api/recipes", request);

            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }

        [Fact]
        public async Task Update_ByAuthor_ReplacesIngredientsAndSteps()
        {
            var client = await CreateUserClientAsync();
            var created = await CreateAsync(client, ValidRecipe());
            var update = ValidRecipe("Better pancakes");
            update.Ingredients = [new SaveIngredientRequest { Name = "Oat flour" }];
            update.Steps = ["Blend", "Rest", "Fry"];

            var response = await client.PutAsJsonAsync($"/api/recipes/{created.Id}", update);

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var recipe = await response.Content.ReadFromJsonAsync<RecipeDetailDto>();
            Assert.Equal("Better pancakes", recipe!.Title);
            Assert.Equal("Oat flour", Assert.Single(recipe.Ingredients).Name);
            Assert.Equal(3, recipe.Steps.Count);
        }

        [Fact]
        public async Task Update_ByAnotherUser_ReturnsForbidden()
        {
            var author = await CreateUserClientAsync();
            var other = await CreateUserClientAsync();
            var created = await CreateAsync(author, ValidRecipe());

            var response = await other.PutAsJsonAsync($"/api/recipes/{created.Id}", ValidRecipe("Hacked"));

            Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        }

        [Fact]
        public async Task Update_AnotherUsersPrivateRecipe_ReturnsNotFound()
        {
            var author = await CreateUserClientAsync();
            var other = await CreateUserClientAsync();
            var created = await CreateAsync(author, ValidRecipe(isPublic: false));

            var response = await other.PutAsJsonAsync($"/api/recipes/{created.Id}", ValidRecipe("Hacked"));

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task Delete_ByAuthor_RemovesRecipe()
        {
            var client = await CreateUserClientAsync();
            var created = await CreateAsync(client, ValidRecipe());

            var response = await client.DeleteAsync($"/api/recipes/{created.Id}");

            Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
            var get = await client.GetAsync($"/api/recipes/{created.Id}");
            Assert.Equal(HttpStatusCode.NotFound, get.StatusCode);
        }

        [Fact]
        public async Task Delete_ByAnotherUser_ReturnsForbidden()
        {
            var author = await CreateUserClientAsync();
            var other = await CreateUserClientAsync();
            var created = await CreateAsync(author, ValidRecipe());

            var response = await other.DeleteAsync($"/api/recipes/{created.Id}");

            Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        }

        [Theory]
        [InlineData("PUT")]
        [InlineData("DELETE")]
        public async Task Preflight_AllowsPutAndDelete(string method)   // #87
        {
            using var corsFactory = factory.WithWebHostBuilder(builder =>
                builder.UseSetting("Cors:AllowedOrigins:0", "https://recipehub.example.test"));
            using var client = corsFactory.CreateClient(new WebApplicationFactoryClientOptions
            {
                BaseAddress = new Uri("https://localhost")
            });
            using var request = new HttpRequestMessage(HttpMethod.Options, "/api/recipes/1");
            request.Headers.Add("Origin", "https://recipehub.example.test");
            request.Headers.Add("Access-Control-Request-Method", method);
            request.Headers.Add("Access-Control-Request-Headers", "authorization,content-type");

            using var response = await client.SendAsync(request);

            Assert.Contains(method, response.Headers.GetValues("Access-Control-Allow-Methods").Single());
        }

        [Fact]
        public async Task Mine_WithoutToken_ReturnsUnauthorized()
        {
            var response = await factory.CreateClient().GetAsync("/api/recipes/mine");

            Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        }

        [Fact]
        public async Task Mine_ReturnsOnlyMyRecipes_IncludingPrivate()
        {
            var me = await CreateUserClientAsync();
            var other = await CreateUserClientAsync();
            await CreateAsync(me, ValidRecipe("My public"));
            await CreateAsync(me, ValidRecipe("My private", isPublic: false));
            await CreateAsync(other, ValidRecipe("Not mine"));

            var recipes = await me.GetFromJsonAsync<List<MyRecipeDto>>("/api/recipes/mine");

            Assert.Equal(2, recipes!.Count);
            Assert.Contains(recipes, r => r.Title == "My private" && !r.IsPublic);
            Assert.DoesNotContain(recipes, r => r.Title == "Not mine");
        }
    }
}