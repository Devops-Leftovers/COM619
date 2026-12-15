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

using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;

using RecipeHub.Infrastructure.Data;

namespace RecipeHub.Api.Tests
{
    /// <summary>
    /// Starts the API in memory for integration tests:
    /// - supplies a test JWT key (CI has no user-secrets)
    /// - replaces SQL Server with an EF Core in-memory database (CI has no SQL Server)
    /// - creates the database once so the HasData seed (6 recipes, 6 authors) is available
    /// </summary>
    public class CustomWebApplicationFactory : WebApplicationFactory<Program>
    {
        private readonly string _databaseName = $"RecipeHubTests-{Guid.NewGuid()}";

        public CustomWebApplicationFactory()
        {
            ClientOptions.BaseAddress = new Uri("https://localhost");
        }

        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Testing");

            // UseSetting is applied early enough for Program.cs to read these values.
            builder.UseSetting("RateLimiting:AuthPermitLimit", "1000");
            builder.UseSetting("Jwt:Key", "test-only-signing-key-that-is-long-enough-for-hmac-sha256-1234567890");
            builder.UseSetting("Jwt:Issuer", "RecipeHub.Api");
            builder.UseSetting("Jwt:Audience", "RecipeHub.Frontend");
            builder.UseSetting("Jwt:ExpiryMinutes", "60");

            builder.ConfigureTestServices(services =>
            {
                // Remove the SQL Server registration added in Program.cs
                services.RemoveAll<DbContextOptions<AppDbContext>>();
                services.RemoveAll<IDbContextOptionsConfiguration<AppDbContext>>();

                services.AddDbContext<AppDbContext>(options =>
                    options.UseInMemoryDatabase(_databaseName));
            });
        }

        protected override IHost CreateHost(IHostBuilder builder)
        {
            var host = base.CreateHost(builder);

            // Create the in-memory database so the seed data is inserted.
            using var scope = host.Services.CreateScope();
            scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.EnsureCreated();

            return host;
        }
    }
}