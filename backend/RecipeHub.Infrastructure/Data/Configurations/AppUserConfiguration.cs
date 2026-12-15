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
    public class AppUserConfiguration : IEntityTypeConfiguration<AppUser>
    {
        public void Configure(EntityTypeBuilder<AppUser> builder)
        {
            builder
                .Property(u => u.DisplayName)
                .IsRequired()
                .HasMaxLength(100);
            builder
                .Property(u => u.Bio)
                .HasMaxLength(500);
            builder
                .Property(u => u.ProfilePictureUrl)
                .HasMaxLength(200);
            builder
                .Property(u => u.Units)
                .IsRequired()
                .HasMaxLength(20);
            builder.HasData(SeedData.Users);
        }
    }
}