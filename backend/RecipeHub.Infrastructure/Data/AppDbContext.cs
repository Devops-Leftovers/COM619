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

using System;

using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

using RecipeHub.Core.Entities;
using RecipeHub.Infrastructure.Identity;



namespace RecipeHub.Infrastructure.Data
{
    public class AppDbContext : IdentityDbContext<AppUser>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Recipe> Recipes
        {
            get
            {
                return Set<Recipe>();
            }
        }

        public DbSet<Ingredient> Ingredients
        {
            get
            {
                return Set<Ingredient>();
            }
        }

        public DbSet<Step> Steps
        {
            get
            {
                return Set<Step>();
            }
        }

        public DbSet<Favourite> Favourites
        {
            get
            {
                return Set<Favourite>();
            }
        }
        #region Required

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        }


        #endregion
    }
}