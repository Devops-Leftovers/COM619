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

namespace RecipeHub.Api.Tests
{
    public class AuthEndpointsTests : IClassFixture<CustomWebApplicationFactory>
    {
        private const string ValidPassword = "Password1";
        private readonly CustomWebApplicationFactory _factory;
        private readonly HttpClient _client;

        public AuthEndpointsTests(CustomWebApplicationFactory factory)
        {
            _factory = factory;
            _client = factory.CreateClient();
        }

        [Theory]
        [InlineData("https://recipehub.example.test", true)]
        [InlineData("https://other.example.test", false)]
        public async Task LoginPreflight_OnlyAllowsConfiguredOrigin(string origin, bool allowed)
        {
            using var factory = _factory.WithWebHostBuilder(builder =>
                builder.UseSetting("Cors:AllowedOrigins:0", "https://recipehub.example.test"));
            using var client = factory.CreateClient(new WebApplicationFactoryClientOptions
            {
                BaseAddress = new Uri("https://localhost")
            });
            using var request = new HttpRequestMessage(HttpMethod.Options, "/api/auth/login");
            request.Headers.Add("Origin", origin);
            request.Headers.Add("Access-Control-Request-Method", "POST");
            request.Headers.Add("Access-Control-Request-Headers", "content-type");

            using var response = await client.SendAsync(request);

            Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
            Assert.Equal(allowed, response.Headers.Contains("Access-Control-Allow-Origin"));
            if (allowed)
            {
                Assert.Equal(origin, Assert.Single(response.Headers.GetValues("Access-Control-Allow-Origin")));
            }
        }

        // Each test uses its own email so tests don't affect each other.
        private static string NewEmail() => $"user-{Guid.NewGuid():N}@recipehub.test";

        private Task<HttpResponseMessage> RegisterAsync(string email, string password = ValidPassword) =>
            _client.PostAsJsonAsync("/api/auth/register", new RegisterRequest
            {
                DisplayName = "Test User",
                Email = email,
                Password = password,
                ConfirmPassword = password
            });

        [Fact]
        public async Task Register_WithValidData_ReturnsToken()
        {
            var response = await RegisterAsync(NewEmail());

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadFromJsonAsync<AuthResponse>();
            Assert.False(string.IsNullOrWhiteSpace(body!.Token));
            Assert.Equal("Test User", body.DisplayName);
        }

        [Fact]
        public async Task Register_WithDuplicateEmail_ReturnsBadRequest()
        {
            var email = NewEmail();
            await RegisterAsync(email);

            var response = await RegisterAsync(email);

            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }

        [Fact]
        public async Task Register_WithWeakPassword_ReturnsBadRequest()
        {
            var response = await RegisterAsync(NewEmail(), "weakpass");   // no uppercase, no digit

            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }

        [Fact]
        public async Task Register_WithMismatchedPasswords_ReturnsBadRequest()
        {
            var response = await _client.PostAsJsonAsync("/api/auth/register", new RegisterRequest
            {
                DisplayName = "Test User",
                Email = NewEmail(),
                Password = ValidPassword,
                ConfirmPassword = "Different1"
            });

            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }

        [Fact]
        public async Task Login_WithCorrectPassword_ReturnsToken()
        {
            var email = NewEmail();
            await RegisterAsync(email);

            var response = await _client.PostAsJsonAsync("/api/auth/login", new LoginRequest(email, ValidPassword));

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadFromJsonAsync<AuthResponse>();
            Assert.False(string.IsNullOrWhiteSpace(body!.Token));
        }

        [Fact]
        public async Task Login_WithWrongPassword_ReturnsUnauthorized()
        {
            var email = NewEmail();
            await RegisterAsync(email);

            var response = await _client.PostAsJsonAsync("/api/auth/login", new LoginRequest(email, "WrongPassword1"));

            Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        }

        [Fact]
        public async Task Login_WithUnknownEmail_ReturnsUnauthorized()
        {
            var response = await _client.PostAsJsonAsync("/api/auth/login", new LoginRequest(NewEmail(), ValidPassword));

            Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        }

        [Fact]
        public async Task Me_WithoutToken_ReturnsUnauthorized()
        {
            var response = await _client.GetAsync("/api/auth/me");

            Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        }

        [Fact]
        public async Task Me_WithValidToken_ReturnsCurrentUser()
        {
            var email = NewEmail();
            var registerResponse = await RegisterAsync(email);
            var auth = await registerResponse.Content.ReadFromJsonAsync<AuthResponse>();

            var request = new HttpRequestMessage(HttpMethod.Get, "/api/auth/me");
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", auth!.Token);
            var response = await _client.SendAsync(request);

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var content = await response.Content.ReadAsStringAsync();
            Assert.Contains(email, content);
        }

        [Theory]
        [InlineData("")]
        [InlineData("WrongPassword1")]
        public async Task DeleteMe_RequiresCurrentPassword(string rejectedPassword)
        {
            using var registration = await RegisterAsync(NewEmail());
            var auth = await registration.Content.ReadFromJsonAsync<AuthResponse>();
            var authorization = new AuthenticationHeaderValue("Bearer", auth!.Token);

            using var unauthorizedRequest = new HttpRequestMessage(HttpMethod.Delete, "/api/auth/me")
            {
                Content = JsonContent.Create(new DeleteAccountRequest { Password = ValidPassword })
            };
            using var unauthorized = await _client.SendAsync(unauthorizedRequest);
            Assert.Equal(HttpStatusCode.Unauthorized, unauthorized.StatusCode);

            using var rejectedRequest = new HttpRequestMessage(HttpMethod.Delete, "/api/auth/me")
            {
                Content = JsonContent.Create(new DeleteAccountRequest { Password = rejectedPassword })
            };
            rejectedRequest.Headers.Authorization = authorization;
            using var rejected = await _client.SendAsync(rejectedRequest);
            Assert.Equal(HttpStatusCode.BadRequest, rejected.StatusCode);

            using var deleteRequest = new HttpRequestMessage(HttpMethod.Delete, "/api/auth/me")
            {
                Content = JsonContent.Create(new DeleteAccountRequest { Password = ValidPassword })
            };
            deleteRequest.Headers.Authorization = authorization;
            using var deleted = await _client.SendAsync(deleteRequest);
            Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);

            using var profileRequest = new HttpRequestMessage(HttpMethod.Get, "/api/auth/me");
            profileRequest.Headers.Authorization = authorization;
            using var profile = await _client.SendAsync(profileRequest);
            Assert.Equal(HttpStatusCode.Unauthorized, profile.StatusCode);
        }
    }
}
