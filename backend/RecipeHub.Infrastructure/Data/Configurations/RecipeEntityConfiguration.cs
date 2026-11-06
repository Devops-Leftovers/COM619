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

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

using RecipeHub.Core.Entities;
using RecipeHub.Infrastructure.Data.Seed;
using RecipeHub.Infrastructure.Identity;

namespace RecipeHub.Infrastructure.Data.Configurations
{
    public class RecipeEntityConfiguration : IEntityTypeConfiguration<Recipe>
    {
        public void Configure(EntityTypeBuilder<Recipe> builder)
        {
            builder
                .Property(r => r.Title)
                .IsRequired()
                .HasMaxLength(200);

            builder
                .Property(r => r.Description)
                .HasMaxLength(2000);
            builder.Property(r => r.AuthorId).IsRequired().HasMaxLength(450);

            builder.HasOne<AppUser>()
                   .WithMany()
                   .HasForeignKey(r => r.AuthorId)
                   .OnDelete(DeleteBehavior.Cascade);
            builder.HasData(SeedData.Recipes);
        }

    }

}