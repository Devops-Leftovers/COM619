using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

using RecipeHub.Core.Entities;
using RecipeHub.Infrastructure.Identity;

namespace RecipeHub.Infrastructure.Data.Configurations
{
    public class FavouriteEntityConfiguration : IEntityTypeConfiguration<Favourite>
    {
        public void Configure(EntityTypeBuilder<Favourite> builder)
        {
            builder.HasKey(f => new { f.UserId, f.RecipeId });

            builder.Property(f => f.UserId).HasMaxLength(450);

            builder.HasOne(f => f.Recipe)
                .WithMany()
                .HasForeignKey(f => f.RecipeId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasOne<AppUser>()
                .WithMany()
                .HasForeignKey(f => f.UserId)
                .OnDelete(DeleteBehavior.ClientCascade);

            builder.HasIndex(f => f.RecipeId);
        }
    }
}