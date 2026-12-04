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
using System.Security.Claims;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

using RecipeHub.Api.Contracts.Auth;
using RecipeHub.Api.Services;
using RecipeHub.Infrastructure.Identity;

namespace RecipeHub.Api.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController(UserManager<AppUser> userManager, ITokenService tokenService) : ControllerBase
    {
        [HttpPost("register")]
        public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request)
        {
            var user = new AppUser
            {
                UserName = request.Email,
                Email = request.Email,
                DisplayName = request.DisplayName
            };

            var result = await userManager.CreateAsync(user, request.Password);
            if (!result.Succeeded)
            {
                foreach (var error in result.Errors)
                    ModelState.AddModelError(error.Code, error.Description);
                return ValidationProblem(ModelState);
            }

            return Ok(BuildResponse(user));
        }

        [HttpPost("login")]
        public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
        {
            var user = await userManager.FindByEmailAsync(request.Email);
            if (user is null || !await userManager.CheckPasswordAsync(user, request.Password))
                return Unauthorized(new { message = "Invalid email or password." });

            return Ok(BuildResponse(user));
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> Me()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)
                         ?? User.FindFirstValue("sub");
            var user = userId is null ? null : await userManager.FindByIdAsync(userId);
            if (user is null) return Unauthorized();

            return Ok(new { user.Id, user.DisplayName, user.Email, user.Bio, user.DarkMode, user.Units });
        }

        [Authorize]
        [HttpPut("me")]
        public async Task<IActionResult> UpdateMe(UpdateProfileRequest request)
        {
            // Get the ID of the currently logged-in user.
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)
                         ?? User.FindFirstValue("sub");

            if (userId is null)
                return Unauthorized();

            // Find that user in the database.
            var user = await userManager.FindByIdAsync(userId);

            if (user is null)
                return Unauthorized();

            // Update only the profile fields.
            user.DisplayName = request.DisplayName.Trim();

            user.Bio = string.IsNullOrWhiteSpace(request.Bio)
                ? null
                : request.Bio.Trim();

            user.DarkMode = request.DarkMode;

            user.Units = request.Units;

            // Save the changes.
            var result = await userManager.UpdateAsync(user);

            if (!result.Succeeded)
            {
                foreach (var error in result.Errors)
                    ModelState.AddModelError(error.Code, error.Description);

                return ValidationProblem(ModelState);
            }

            return Ok(new
            {
                user.Id,
                user.DisplayName,
                user.Email,
                user.Bio,
                user.DarkMode,
                user.Units
            });
        }


        private AuthResponse BuildResponse(AppUser user)
        {
            var (token, expiresAt) = tokenService.CreateToken(user);
            return new AuthResponse(token, expiresAt, user.Id, user.DisplayName, user.Email!);
        }
    }
}