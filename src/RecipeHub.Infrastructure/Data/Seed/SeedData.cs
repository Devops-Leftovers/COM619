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

using RecipeHub.Core.Entities;
using RecipeHub.Infrastructure.Identity;

namespace RecipeHub.Infrastructure.Data.Seed
{
    // The six recipes from the RecipeHub Figma prototype, used as seed data.
    // Ids and dates are fixed so EF Core migrations stay stable.
    // AuthorId values are placeholders until seed users are added (issue #14).

    public static class SeedData
    {
        private static readonly DateTime SeedDate = new(2026, 11, 1, 0, 0, 0, DateTimeKind.Utc);

        public static readonly Recipe[] Recipes =
        {
            new Recipe
            {
                Id = 1,
                AuthorId = "seed-maya",
                Title = "Creamy tomato rigatoni",
                Description = "A silky, comforting tomato pasta with garlic, parmesan, and a bright finish of lemon. Weeknight-friendly and endlessly satisfying.",
                CookingTimeMinutes = 35,
                Servings = 4,
                IsPublic = true,
                CreatedAt = SeedDate,
                UpdatedAt = SeedDate
            },
            new Recipe
            {
                Id = 2,
                AuthorId = "seed-sam",
                Title = "Golden lentil soup",
                Description = "A hearty golden lentil soup with warming spices, tomatoes and a fresh lemon finish.",
                CookingTimeMinutes = 45,
                Servings = 4,
                IsPublic = true,
                CreatedAt = SeedDate,
                UpdatedAt = SeedDate
            },
            new Recipe
            {
                Id = 3,
                AuthorId = "seed-leah",
                Title = "Herby tomato panzanella",
                Description = "A fresh Italian-style tomato and bread salad with basil and a tangy dressing.",
                CookingTimeMinutes = 20,
                Servings = 2,
                IsPublic = true,
                CreatedAt = SeedDate,
                UpdatedAt = SeedDate
            },
            new Recipe
            {
                Id = 4,
                AuthorId = "seed-jamie",
                Title = "Sunday sharing table",
                Description = "A generous sharing meal with roasted vegetables, pasta and a colourful side salad.",
                CookingTimeMinutes = 60,
                Servings = 6,
                IsPublic = true,
                CreatedAt = SeedDate,
                UpdatedAt = SeedDate
            },
            new Recipe
            {
                Id = 5,
                AuthorId = "seed-priya",
                Title = "Garden crunch salad",
                Description = "A crunchy, refreshing salad packed with colourful vegetables and a simple lemon dressing.",
                CookingTimeMinutes = 15,
                Servings = 2,
                IsPublic = true,
                CreatedAt = SeedDate,
                UpdatedAt = SeedDate
            },
            new Recipe
            {
                Id = 6,
                AuthorId = "seed-noah",
                Title = "Roasted harvest bowl",
                Description = "A nourishing plant-based bowl with roasted seasonal vegetables and a creamy tahini dressing.",
                CookingTimeMinutes = 40,
                Servings = 2,
                IsPublic = true,
                CreatedAt = SeedDate,
                UpdatedAt = SeedDate
            }
        };

        public static readonly Ingredient[] Ingredients =
        {
            // 1. Creamy tomato rigatoni
            new Ingredient { Id = 1, RecipeId = 1, SortOrder = 1, Name = "Rigatoni pasta", Amount = 400, Unit = "g" },
            new Ingredient { Id = 2, RecipeId = 1, SortOrder = 2, Name = "Olive oil", Amount = 2, Unit = "tbsp" },
            new Ingredient { Id = 3, RecipeId = 1, SortOrder = 3, Name = "Garlic cloves, finely sliced", Amount = 3 },
            new Ingredient { Id = 4, RecipeId = 1, SortOrder = 4, Name = "Crushed tomatoes", Amount = 400, Unit = "g" },
            new Ingredient { Id = 5, RecipeId = 1, SortOrder = 5, Name = "Double cream", Amount = 120, Unit = "ml" },
            new Ingredient { Id = 6, RecipeId = 1, SortOrder = 6, Name = "Parmesan, finely grated", Amount = 60, Unit = "g" },
            new Ingredient { Id = 7, RecipeId = 1, SortOrder = 7, Name = "Unwaxed lemon", Amount = 0.5m },
            new Ingredient { Id = 8, RecipeId = 1, SortOrder = 8, Name = "Fresh basil", Amount = 1, Unit = "handful" },
 
            // 2. Golden lentil soup
            new Ingredient { Id = 9, RecipeId = 2, SortOrder = 1, Name = "Red lentils", Amount = 250, Unit = "g" },
            new Ingredient { Id = 10, RecipeId = 2, SortOrder = 2, Name = "Onion", Amount = 1 },
            new Ingredient { Id = 11, RecipeId = 2, SortOrder = 3, Name = "Carrots", Amount = 2 },
            new Ingredient { Id = 12, RecipeId = 2, SortOrder = 4, Name = "Garlic cloves", Amount = 2 },
            new Ingredient { Id = 13, RecipeId = 2, SortOrder = 5, Name = "Vegetable stock", Amount = 900, Unit = "ml" },
            new Ingredient { Id = 14, RecipeId = 2, SortOrder = 6, Name = "Chopped tomatoes", Amount = 200, Unit = "g" },
            new Ingredient { Id = 15, RecipeId = 2, SortOrder = 7, Name = "Ground cumin", Amount = 1, Unit = "tsp" },
            new Ingredient { Id = 16, RecipeId = 2, SortOrder = 8, Name = "Turmeric", Amount = 0.5m, Unit = "tsp" },
            new Ingredient { Id = 17, RecipeId = 2, SortOrder = 9, Name = "Lemon", Amount = 0.5m },
 
            // 3. Herby tomato panzanella
            new Ingredient { Id = 18, RecipeId = 3, SortOrder = 1, Name = "Ripe tomatoes", Amount = 400, Unit = "g" },
            new Ingredient { Id = 19, RecipeId = 3, SortOrder = 2, Name = "Day-old bread", Amount = 150, Unit = "g" },
            new Ingredient { Id = 20, RecipeId = 3, SortOrder = 3, Name = "Cucumber", Amount = 0.5m },
            new Ingredient { Id = 21, RecipeId = 3, SortOrder = 4, Name = "Red onion", Amount = 0.5m },
            new Ingredient { Id = 22, RecipeId = 3, SortOrder = 5, Name = "Fresh basil", Amount = 1, Unit = "handful" },
            new Ingredient { Id = 23, RecipeId = 3, SortOrder = 6, Name = "Olive oil", Amount = 3, Unit = "tbsp" },
            new Ingredient { Id = 24, RecipeId = 3, SortOrder = 7, Name = "Red wine vinegar", Amount = 1, Unit = "tbsp" },
            new Ingredient { Id = 25, RecipeId = 3, SortOrder = 8, Name = "Salt and pepper", Amount = null, Unit = "to taste" },
 
            // 4. Sunday sharing table
            new Ingredient { Id = 26, RecipeId = 4, SortOrder = 1, Name = "Mixed vegetables", Amount = 800, Unit = "g" },
            new Ingredient { Id = 27, RecipeId = 4, SortOrder = 2, Name = "Pasta", Amount = 500, Unit = "g" },
            new Ingredient { Id = 28, RecipeId = 4, SortOrder = 3, Name = "Tomato sauce", Amount = 500, Unit = "ml" },
            new Ingredient { Id = 29, RecipeId = 4, SortOrder = 4, Name = "Mixed salad leaves", Amount = 150, Unit = "g" },
            new Ingredient { Id = 30, RecipeId = 4, SortOrder = 5, Name = "Cherry tomatoes", Amount = 200, Unit = "g" },
            new Ingredient { Id = 31, RecipeId = 4, SortOrder = 6, Name = "Olive oil", Amount = 3, Unit = "tbsp" },
            new Ingredient { Id = 32, RecipeId = 4, SortOrder = 7, Name = "Garlic cloves", Amount = 3 },
            new Ingredient { Id = 33, RecipeId = 4, SortOrder = 8, Name = "Dried oregano", Amount = 1, Unit = "tsp" },
 
            // 5. Garden crunch salad
            new Ingredient { Id = 34, RecipeId = 5, SortOrder = 1, Name = "Mixed salad leaves", Amount = 120, Unit = "g" },
            new Ingredient { Id = 35, RecipeId = 5, SortOrder = 2, Name = "Cucumber", Amount = 0.5m },
            new Ingredient { Id = 36, RecipeId = 5, SortOrder = 3, Name = "Carrot", Amount = 1 },
            new Ingredient { Id = 37, RecipeId = 5, SortOrder = 4, Name = "Cherry tomatoes", Amount = 150, Unit = "g" },
            new Ingredient { Id = 38, RecipeId = 5, SortOrder = 5, Name = "Apple", Amount = 1 },
            new Ingredient { Id = 39, RecipeId = 5, SortOrder = 6, Name = "Pumpkin seeds", Amount = 2, Unit = "tbsp" },
            new Ingredient { Id = 40, RecipeId = 5, SortOrder = 7, Name = "Olive oil", Amount = 2, Unit = "tbsp" },
            new Ingredient { Id = 41, RecipeId = 5, SortOrder = 8, Name = "Lemon juice", Amount = 1, Unit = "tbsp" },
 
            // 6. Roasted harvest bowl
            new Ingredient { Id = 42, RecipeId = 6, SortOrder = 1, Name = "Sweet potato", Amount = 1, Unit = "large" },
            new Ingredient { Id = 43, RecipeId = 6, SortOrder = 2, Name = "Chickpeas", Amount = 1, Unit = "tin (400 g)" },
            new Ingredient { Id = 44, RecipeId = 6, SortOrder = 3, Name = "Broccoli", Amount = 200, Unit = "g" },
            new Ingredient { Id = 45, RecipeId = 6, SortOrder = 4, Name = "Cooked quinoa", Amount = 200, Unit = "g" },
            new Ingredient { Id = 46, RecipeId = 6, SortOrder = 5, Name = "Olive oil", Amount = 2, Unit = "tbsp" },
            new Ingredient { Id = 47, RecipeId = 6, SortOrder = 6, Name = "Smoked paprika", Amount = 1, Unit = "tsp" },
            new Ingredient { Id = 48, RecipeId = 6, SortOrder = 7, Name = "Tahini", Amount = 2, Unit = "tbsp" },
            new Ingredient { Id = 49, RecipeId = 6, SortOrder = 8, Name = "Lemon juice", Amount = 1, Unit = "tbsp" }
        };

        public static readonly Step[] Steps =
        {
            // 1. Creamy tomato rigatoni
            new Step { Id = 1, RecipeId = 1, StepNumber = 1, Instruction = "Bring a large pan of well-salted water to the boil. Cook the rigatoni until just al dente, reserving a mugful of pasta water." },
            new Step { Id = 2, RecipeId = 1, StepNumber = 2, Instruction = "Warm the olive oil in a wide pan. Add the garlic and cook gently for one minute until fragrant, taking care not to brown it." },
            new Step { Id = 3, RecipeId = 1, StepNumber = 3, Instruction = "Pour in the tomatoes, season generously, and simmer for 12–15 minutes until glossy and reduced." },
            new Step { Id = 4, RecipeId = 1, StepNumber = 4, Instruction = "Lower the heat and stir in the cream, parmesan, and a splash of pasta water. Add the rigatoni and toss until every piece is coated." },
            new Step { Id = 5, RecipeId = 1, StepNumber = 5, Instruction = "Finish with lemon zest, a squeeze of juice, torn basil, black pepper, and a little more parmesan." },
 
            // 2. Golden lentil soup
            new Step { Id = 6, RecipeId = 2, StepNumber = 1, Instruction = "Rinse the lentils and finely chop the onion and carrots." },
            new Step { Id = 7, RecipeId = 2, StepNumber = 2, Instruction = "Soften the onion and carrots in a little oil; add garlic, cumin and turmeric." },
            new Step { Id = 8, RecipeId = 2, StepNumber = 3, Instruction = "Stir in lentils, tomatoes and vegetable stock." },
            new Step { Id = 9, RecipeId = 2, StepNumber = 4, Instruction = "Simmer for about 25–30 minutes until the lentils are tender." },
            new Step { Id = 10, RecipeId = 2, StepNumber = 5, Instruction = "Season, add lemon juice and serve warm." },
 
            // 3. Herby tomato panzanella
            new Step { Id = 11, RecipeId = 3, StepNumber = 1, Instruction = "Tear the bread into bite-size pieces and toast lightly if soft." },
            new Step { Id = 12, RecipeId = 3, StepNumber = 2, Instruction = "Chop the tomatoes and cucumber and thinly slice the red onion." },
            new Step { Id = 13, RecipeId = 3, StepNumber = 3, Instruction = "Whisk together oil, vinegar, salt and pepper." },
            new Step { Id = 14, RecipeId = 3, StepNumber = 4, Instruction = "Toss the vegetables and bread with the dressing." },
            new Step { Id = 15, RecipeId = 3, StepNumber = 5, Instruction = "Fold in basil and let stand for 5 minutes before serving." },
 
            // 4. Sunday sharing table
            new Step { Id = 16, RecipeId = 4, StepNumber = 1, Instruction = "Heat the oven to 200°C and cut the vegetables into chunks." },
            new Step { Id = 17, RecipeId = 4, StepNumber = 2, Instruction = "Toss vegetables with olive oil, garlic and oregano; roast for 30–35 minutes." },
            new Step { Id = 18, RecipeId = 4, StepNumber = 3, Instruction = "Cook pasta in salted water and heat the tomato sauce separately." },
            new Step { Id = 19, RecipeId = 4, StepNumber = 4, Instruction = "Combine the cooked pasta and sauce, then arrange with the roasted vegetables." },
            new Step { Id = 20, RecipeId = 4, StepNumber = 5, Instruction = "Prepare the side salad and serve everything on the table to share." },
 
            // 5. Garden crunch salad
            new Step { Id = 21, RecipeId = 5, StepNumber = 1, Instruction = "Wash and dry the salad leaves." },
            new Step { Id = 22, RecipeId = 5, StepNumber = 2, Instruction = "Slice the cucumber and apple, grate the carrot and halve the tomatoes." },
            new Step { Id = 23, RecipeId = 5, StepNumber = 3, Instruction = "Whisk olive oil with lemon juice and a pinch of salt." },
            new Step { Id = 24, RecipeId = 5, StepNumber = 4, Instruction = "Toss the vegetables and apple in a large bowl." },
            new Step { Id = 25, RecipeId = 5, StepNumber = 5, Instruction = "Sprinkle with pumpkin seeds and add the dressing just before serving." },
 
            // 6. Roasted harvest bowl
            new Step { Id = 26, RecipeId = 6, StepNumber = 1, Instruction = "Heat the oven to 200°C and dice the sweet potato." },
            new Step { Id = 27, RecipeId = 6, StepNumber = 2, Instruction = "Drain chickpeas; toss with sweet potato, broccoli, oil and smoked paprika." },
            new Step { Id = 28, RecipeId = 6, StepNumber = 3, Instruction = "Roast for 25–30 minutes until vegetables are tender." },
            new Step { Id = 29, RecipeId = 6, StepNumber = 4, Instruction = "Whisk tahini with lemon juice and a little water to make a dressing." },
            new Step { Id = 30, RecipeId = 6, StepNumber = 5, Instruction = "Divide quinoa between bowls, add roast vegetables and drizzle with dressing." }
        };

        public static readonly AppUser[] Users =
        {
            SeedUser("seed-maya",  "maya.chen@recipehub.test",    "Maya Chen"),
            SeedUser("seed-sam",   "sam.okafor@recipehub.test",   "Sam Okafor"),
            SeedUser("seed-leah",  "leah.martin@recipehub.test",  "Leah Martin"),
            SeedUser("seed-jamie", "jamie.liu@recipehub.test",    "Jamie Liu"),
            SeedUser("seed-priya", "priya.shah@recipehub.test",   "Priya Shah"),
            SeedUser("seed-noah",  "noah.williams@recipehub.test","Noah Williams")
        };

        private static AppUser SeedUser(string id, string email, string displayName) => new AppUser
        {
            Id = id,
            UserName = email,
            NormalizedUserName = email.ToUpperInvariant(),
            Email = email,
            NormalizedEmail = email.ToUpperInvariant(),
            EmailConfirmed = true,
            DisplayName = displayName,
            Bio = "Student cook",
            CreatedAt = SeedDate,
            SecurityStamp = $"{id}-security-stamp",
            ConcurrencyStamp = $"{id}-concurrency-stamp"
        };
    }
}