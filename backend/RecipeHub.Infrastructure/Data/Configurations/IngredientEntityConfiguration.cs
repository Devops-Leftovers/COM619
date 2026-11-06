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

namespace RecipeHub.Infrastructure.Data.Configurations
{
    public class IngredientEntityConfiguration : IEntityTypeConfiguration<Ingredient>
    {
        public void Configure(EntityTypeBuilder<Ingredient> builder)
        {
            builder
                .Property(i => i.Name)
                .IsRequired()
                .HasMaxLength(200);
            builder
                .Property(i => i.Amount)
                .HasPrecision(10, 2);
            builder
                .Property(i => i.Unit)
                .HasMaxLength(50);
            builder.HasData(SeedData.Ingredients);
        }

    }

}