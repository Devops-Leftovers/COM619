
using System.ComponentModel.DataAnnotations;

namespace RecipeHub.Api.Contracts.Auth
{
    public class UpdateProfileRequest
    {
        [Required]
        [StringLength(100, MinimumLength = 1)]
        public string DisplayName { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Bio { get; set; }

        public bool DarkMode { get; set; }

        [Required]
        [RegularExpression(
            "^(Metric|Imperial)$",
            ErrorMessage = "Units must be either Metric or Imperial.")]
        public string Units { get; set; } = "Metric";
    }
}
