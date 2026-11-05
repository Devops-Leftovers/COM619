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

using RecipeHub.Infrastructure.Data.Seed;

namespace RecipeHub.Api.Tests
{
    public class SeedDataTests
    {
        [Fact]
        public void SeedData_HasSixRecipes()
        {
            Assert.Equal(6, SeedData.Recipes.Length);
        }

        [Fact]
        public void SeedData_AllRecipesHaveTitleAndAuthor()
        {
            Assert.All(SeedData.Recipes, r =>
            {
                Assert.False(string.IsNullOrWhiteSpace(r.Title));
                Assert.False(string.IsNullOrWhiteSpace(r.AuthorId));
            });
        }

        [Fact]
        public void SeedData_AllIngredientsBelongToARecipe()
        {
            var recipeIds = SeedData.Recipes.Select(r => r.Id).ToList();

            Assert.All(SeedData.Ingredients, i => Assert.Contains(i.RecipeId, recipeIds));
        }

        [Fact]
        public void SeedData_AllStepsBelongToARecipe()
        {
            var recipeIds = SeedData.Recipes.Select(r => r.Id).ToList();

            Assert.All(SeedData.Steps, s => Assert.Contains(s.RecipeId, recipeIds));
        }

        [Fact]
        public void SeedData_IdsAreUnique()
        {
            Assert.Equal(SeedData.Recipes.Length, SeedData.Recipes.Select(r => r.Id).Distinct().Count());
            Assert.Equal(SeedData.Ingredients.Length, SeedData.Ingredients.Select(i => i.Id).Distinct().Count());
            Assert.Equal(SeedData.Steps.Length, SeedData.Steps.Select(s => s.Id).Distinct().Count());
        }

        [Fact]
        public void SeedData_EveryRecipeHasIngredientsAndSteps()
        {
            Assert.All(SeedData.Recipes, r =>
            {
                Assert.Contains(SeedData.Ingredients, i => i.RecipeId == r.Id);
                Assert.Contains(SeedData.Steps, s => s.RecipeId == r.Id);
            });
        }

        [Fact]
        public void SeedData_StepNumbersAreSequentialPerRecipe()
        {
            foreach (var recipe in SeedData.Recipes)
            {
                var stepNumbers = SeedData.Steps
                    .Where(s => s.RecipeId == recipe.Id)
                    .Select(s => s.StepNumber)
                    .OrderBy(n => n)
                    .ToList();

                var expected = Enumerable.Range(1, stepNumbers.Count).ToList();

                Assert.Equal(expected, stepNumbers);
            }
        }
    }
}