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
using Microsoft.AspNetCore.Identity;


namespace RecipeHub.Infrastructure.Identity
{
    public class AppUser : IdentityUser
    {
        
        public string DisplayName { get; set; } = string.Empty;

        public string? Bio { get; set; }

        public string? ProfilePictureUrl { get; set; }

        public bool DarkMode { get; set; } = false;

        public string Units { get; set; } = "Metric";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    }

}