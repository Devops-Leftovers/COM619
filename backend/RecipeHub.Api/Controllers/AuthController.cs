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
using Microsoft.AspNetCore.RateLimiting;

using RecipeHub.Api.Contracts.Auth;
using RecipeHub.Api.Services;
using RecipeHub.Infrastructure.Data;
using RecipeHub.Infrastructure.Identity;

namespace RecipeHub.Api.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController(
        UserManager<AppUser> userManager,
        ITokenService tokenService,
        AppDbContext db) : ControllerBase
    {

        [EnableRateLimiting("auth")]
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

        [EnableRateLimiting("auth")]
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
            var user = await GetCurrentUserAsync();
            if (user is null) return Unauthorized();

            return Ok(new { user.Id, user.DisplayName, user.Email, user.Bio, user.DarkMode, user.Units });
        }

        [Authorize]
        [HttpPut("me")]
        public async Task<IActionResult> UpdateMe(UpdateProfileRequest request)
        {
            var user = await GetCurrentUserAsync();
            if (user is null)
                return Unauthorized();

            // Update only the profile fields.
            user.DisplayName = request.DisplayName.Trim();
            user.Bio = string.IsNullOrWhiteSpace(request.Bio) ? null : request.Bio.Trim();
            user.DarkMode = request.DarkMode;
            user.Units = request.Units;

            var result = await userManager.UpdateAsync(user);
            if (!result.Succeeded)
            {
                foreach (var error in result.Errors)
                    ModelState.AddModelError(error.Code, error.Description);
                return ValidationProblem(ModelState);
            }

            return Ok(new { user.Id, user.DisplayName, user.Email, user.Bio, user.DarkMode, user.Units });
        }

        // DELETE /api/auth/me
        [Authorize]
        [HttpDelete("me")]
        public async Task<IActionResult> DeleteMe(DeleteAccountRequest request)
        {
            var user = await GetCurrentUserAsync();
            if (user is null)
                return Unauthorized();

            // Ask for the password again so a stolen token can't delete the account.
            if (!await userManager.CheckPasswordAsync(user, request.Password))
            {
                ModelState.AddModelError(nameof(request.Password), "Password is incorrect.");
                return ValidationProblem(ModelState);
            }

            // Remove everything that belongs to the user. Nothing is saved yet:
            // DeleteAsync saves it all together with the user in one transaction.
            db.Favourites.RemoveRange(db.Favourites.Where(f => f.UserId == user.Id));
            db.Recipes.RemoveRange(db.Recipes.Where(r => r.AuthorId == user.Id));

            var result = await userManager.DeleteAsync(user);
            if (!result.Succeeded)
                return Problem("The account could not be deleted.");

            return NoContent();
        }

        private async Task<AppUser?> GetCurrentUserAsync()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
            return userId is null ? null : await userManager.FindByIdAsync(userId);
        }

        private AuthResponse BuildResponse(AppUser user)
        {
            var (token, expiresAt) = tokenService.CreateToken(user);
            return new AuthResponse(token, expiresAt, user.Id, user.DisplayName, user.Email!);
        }
    }
}