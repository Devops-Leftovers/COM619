using System;

using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace RecipeHub.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class SeedRecipes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Step_Recipes_RecipeId",
                table: "Step");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Step",
                table: "Step");

            migrationBuilder.RenameTable(
                name: "Step",
                newName: "Steps");

            migrationBuilder.RenameIndex(
                name: "IX_Step_RecipeId",
                table: "Steps",
                newName: "IX_Steps_RecipeId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Steps",
                table: "Steps",
                column: "Id");

            migrationBuilder.InsertData(
                table: "Recipes",
                columns: new[] { "Id", "AuthorId", "CookingTimeMinutes", "CreatedAt", "Description", "IsPublic", "PhotoUrl", "Servings", "Title", "UpdatedAt" },
                values: new object[,]
                {
                    { 1, "seed-maya", 35, new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc), "A silky, comforting tomato pasta with garlic, parmesan, and a bright finish of lemon. Weeknight-friendly and endlessly satisfying.", true, null, 4, "Creamy tomato rigatoni", new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 2, "seed-sam", 45, new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc), "A hearty golden lentil soup with warming spices, tomatoes and a fresh lemon finish.", true, null, 4, "Golden lentil soup", new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 3, "seed-leah", 20, new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc), "A fresh Italian-style tomato and bread salad with basil and a tangy dressing.", true, null, 2, "Herby tomato panzanella", new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 4, "seed-jamie", 60, new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc), "A generous sharing meal with roasted vegetables, pasta and a colourful side salad.", true, null, 6, "Sunday sharing table", new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 5, "seed-priya", 15, new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc), "A crunchy, refreshing salad packed with colourful vegetables and a simple lemon dressing.", true, null, 2, "Garden crunch salad", new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { 6, "seed-noah", 40, new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc), "A nourishing plant-based bowl with roasted seasonal vegetables and a creamy tahini dressing.", true, null, 2, "Roasted harvest bowl", new DateTime(2026, 11, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "Ingredients",
                columns: new[] { "Id", "Amount", "Name", "RecipeId", "SortOrder", "Unit" },
                values: new object[,]
                {
                    { 1, 400m, "Rigatoni pasta", 1, 1, "g" },
                    { 2, 2m, "Olive oil", 1, 2, "tbsp" },
                    { 3, 3m, "Garlic cloves, finely sliced", 1, 3, null },
                    { 4, 400m, "Crushed tomatoes", 1, 4, "g" },
                    { 5, 120m, "Double cream", 1, 5, "ml" },
                    { 6, 60m, "Parmesan, finely grated", 1, 6, "g" },
                    { 7, 0.5m, "Unwaxed lemon", 1, 7, null },
                    { 8, 1m, "Fresh basil", 1, 8, "handful" },
                    { 9, 250m, "Red lentils", 2, 1, "g" },
                    { 10, 1m, "Onion", 2, 2, null },
                    { 11, 2m, "Carrots", 2, 3, null },
                    { 12, 2m, "Garlic cloves", 2, 4, null },
                    { 13, 900m, "Vegetable stock", 2, 5, "ml" },
                    { 14, 200m, "Chopped tomatoes", 2, 6, "g" },
                    { 15, 1m, "Ground cumin", 2, 7, "tsp" },
                    { 16, 0.5m, "Turmeric", 2, 8, "tsp" },
                    { 17, 0.5m, "Lemon", 2, 9, null },
                    { 18, 400m, "Ripe tomatoes", 3, 1, "g" },
                    { 19, 150m, "Day-old bread", 3, 2, "g" },
                    { 20, 0.5m, "Cucumber", 3, 3, null },
                    { 21, 0.5m, "Red onion", 3, 4, null },
                    { 22, 1m, "Fresh basil", 3, 5, "handful" },
                    { 23, 3m, "Olive oil", 3, 6, "tbsp" },
                    { 24, 1m, "Red wine vinegar", 3, 7, "tbsp" },
                    { 25, null, "Salt and pepper", 3, 8, "to taste" },
                    { 26, 800m, "Mixed vegetables", 4, 1, "g" },
                    { 27, 500m, "Pasta", 4, 2, "g" },
                    { 28, 500m, "Tomato sauce", 4, 3, "ml" },
                    { 29, 150m, "Mixed salad leaves", 4, 4, "g" },
                    { 30, 200m, "Cherry tomatoes", 4, 5, "g" },
                    { 31, 3m, "Olive oil", 4, 6, "tbsp" },
                    { 32, 3m, "Garlic cloves", 4, 7, null },
                    { 33, 1m, "Dried oregano", 4, 8, "tsp" },
                    { 34, 120m, "Mixed salad leaves", 5, 1, "g" },
                    { 35, 0.5m, "Cucumber", 5, 2, null },
                    { 36, 1m, "Carrot", 5, 3, null },
                    { 37, 150m, "Cherry tomatoes", 5, 4, "g" },
                    { 38, 1m, "Apple", 5, 5, null },
                    { 39, 2m, "Pumpkin seeds", 5, 6, "tbsp" },
                    { 40, 2m, "Olive oil", 5, 7, "tbsp" },
                    { 41, 1m, "Lemon juice", 5, 8, "tbsp" },
                    { 42, 1m, "Sweet potato", 6, 1, "large" },
                    { 43, 1m, "Chickpeas", 6, 2, "tin (400 g)" },
                    { 44, 200m, "Broccoli", 6, 3, "g" },
                    { 45, 200m, "Cooked quinoa", 6, 4, "g" },
                    { 46, 2m, "Olive oil", 6, 5, "tbsp" },
                    { 47, 1m, "Smoked paprika", 6, 6, "tsp" },
                    { 48, 2m, "Tahini", 6, 7, "tbsp" },
                    { 49, 1m, "Lemon juice", 6, 8, "tbsp" }
                });

            migrationBuilder.InsertData(
                table: "Steps",
                columns: new[] { "Id", "Instruction", "RecipeId", "StepNumber" },
                values: new object[,]
                {
                    { 1, "Bring a large pan of well-salted water to the boil. Cook the rigatoni until just al dente, reserving a mugful of pasta water.", 1, 1 },
                    { 2, "Warm the olive oil in a wide pan. Add the garlic and cook gently for one minute until fragrant, taking care not to brown it.", 1, 2 },
                    { 3, "Pour in the tomatoes, season generously, and simmer for 12–15 minutes until glossy and reduced.", 1, 3 },
                    { 4, "Lower the heat and stir in the cream, parmesan, and a splash of pasta water. Add the rigatoni and toss until every piece is coated.", 1, 4 },
                    { 5, "Finish with lemon zest, a squeeze of juice, torn basil, black pepper, and a little more parmesan.", 1, 5 },
                    { 6, "Rinse the lentils and finely chop the onion and carrots.", 2, 1 },
                    { 7, "Soften the onion and carrots in a little oil; add garlic, cumin and turmeric.", 2, 2 },
                    { 8, "Stir in lentils, tomatoes and vegetable stock.", 2, 3 },
                    { 9, "Simmer for about 25–30 minutes until the lentils are tender.", 2, 4 },
                    { 10, "Season, add lemon juice and serve warm.", 2, 5 },
                    { 11, "Tear the bread into bite-size pieces and toast lightly if soft.", 3, 1 },
                    { 12, "Chop the tomatoes and cucumber and thinly slice the red onion.", 3, 2 },
                    { 13, "Whisk together oil, vinegar, salt and pepper.", 3, 3 },
                    { 14, "Toss the vegetables and bread with the dressing.", 3, 4 },
                    { 15, "Fold in basil and let stand for 5 minutes before serving.", 3, 5 },
                    { 16, "Heat the oven to 200°C and cut the vegetables into chunks.", 4, 1 },
                    { 17, "Toss vegetables with olive oil, garlic and oregano; roast for 30–35 minutes.", 4, 2 },
                    { 18, "Cook pasta in salted water and heat the tomato sauce separately.", 4, 3 },
                    { 19, "Combine the cooked pasta and sauce, then arrange with the roasted vegetables.", 4, 4 },
                    { 20, "Prepare the side salad and serve everything on the table to share.", 4, 5 },
                    { 21, "Wash and dry the salad leaves.", 5, 1 },
                    { 22, "Slice the cucumber and apple, grate the carrot and halve the tomatoes.", 5, 2 },
                    { 23, "Whisk olive oil with lemon juice and a pinch of salt.", 5, 3 },
                    { 24, "Toss the vegetables and apple in a large bowl.", 5, 4 },
                    { 25, "Sprinkle with pumpkin seeds and add the dressing just before serving.", 5, 5 },
                    { 26, "Heat the oven to 200°C and dice the sweet potato.", 6, 1 },
                    { 27, "Drain chickpeas; toss with sweet potato, broccoli, oil and smoked paprika.", 6, 2 },
                    { 28, "Roast for 25–30 minutes until vegetables are tender.", 6, 3 },
                    { 29, "Whisk tahini with lemon juice and a little water to make a dressing.", 6, 4 },
                    { 30, "Divide quinoa between bowls, add roast vegetables and drizzle with dressing.", 6, 5 }
                });

            migrationBuilder.AddForeignKey(
                name: "FK_Steps_Recipes_RecipeId",
                table: "Steps",
                column: "RecipeId",
                principalTable: "Recipes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Steps_Recipes_RecipeId",
                table: "Steps");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Steps",
                table: "Steps");

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 6);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 7);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 8);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 9);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 10);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 13);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 14);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 15);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 16);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 17);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 18);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 19);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 20);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 21);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 22);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 23);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 24);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 25);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 26);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 27);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 28);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 29);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 30);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 31);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 32);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 33);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 34);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 35);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 36);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 37);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 38);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 39);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 40);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 41);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 42);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 43);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 44);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 45);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 46);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 47);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 48);

            migrationBuilder.DeleteData(
                table: "Ingredients",
                keyColumn: "Id",
                keyValue: 49);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 6);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 7);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 8);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 9);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 10);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 11);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 12);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 13);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 14);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 15);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 16);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 17);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 18);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 19);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 20);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 21);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 22);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 23);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 24);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 25);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 26);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 27);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 28);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 29);

            migrationBuilder.DeleteData(
                table: "Steps",
                keyColumn: "Id",
                keyValue: 30);

            migrationBuilder.DeleteData(
                table: "Recipes",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "Recipes",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "Recipes",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.DeleteData(
                table: "Recipes",
                keyColumn: "Id",
                keyValue: 4);

            migrationBuilder.DeleteData(
                table: "Recipes",
                keyColumn: "Id",
                keyValue: 5);

            migrationBuilder.DeleteData(
                table: "Recipes",
                keyColumn: "Id",
                keyValue: 6);

            migrationBuilder.RenameTable(
                name: "Steps",
                newName: "Step");

            migrationBuilder.RenameIndex(
                name: "IX_Steps_RecipeId",
                table: "Step",
                newName: "IX_Step_RecipeId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Step",
                table: "Step",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Step_Recipes_RecipeId",
                table: "Step",
                column: "RecipeId",
                principalTable: "Recipes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}