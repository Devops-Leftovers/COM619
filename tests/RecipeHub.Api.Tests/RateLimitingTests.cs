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

using Microsoft.AspNetCore.Hosting;

using RecipeHub.Api.Contracts.Auth;

namespace RecipeHub.Api.Tests
{
    public class RateLimitingTests(CustomWebApplicationFactory factory)
        : IClassFixture<CustomWebApplicationFactory>
    {
        [Fact]
        public async Task Login_TooManyAttempts_ReturnsTooManyRequests()
        {
            using var limited = factory.WithWebHostBuilder(b => b.UseSetting("RateLimiting:AuthPermitLimit", "3"));
            var client = limited.CreateClient();
            var login = new LoginRequest("nobody@recipehub.test", "WrongPassword1");

            for (var i = 0; i < 3; i++)
            {
                var allowed = await client.PostAsJsonAsync("/api/auth/login", login);
                Assert.Equal(HttpStatusCode.Unauthorized, allowed.StatusCode);
            }

            var blocked = await client.PostAsJsonAsync("/api/auth/login", login);
            Assert.Equal(HttpStatusCode.TooManyRequests, blocked.StatusCode);
        }

        [Fact]
        public async Task OtherEndpoints_AreNotRateLimited()
        {
            using var limited = factory.WithWebHostBuilder(b => b.UseSetting("RateLimiting:AuthPermitLimit", "1"));
            var client = limited.CreateClient();

            for (var i = 0; i < 5; i++)
            {
                var response = await client.GetAsync("/api/recipes");
                Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            }
        }
    }
}