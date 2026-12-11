RecipeHub
COM16
  

TECHNOLOGY STACK
so for the technology stack we used frontend backend framework,databaseorm and authentification as the main copponenet for the applicatoin the frontend uses react and vite as technologies while the backend has ASp.net Core WEB API ,C  # the database used was Azure SQL


Framework

.NET 10

Database

Azure SQL

ORM

Entity Framework Core

Authentication

ASP.NET Core Identity and JWT

Version Control

Git and GitHub

CI/CD

GitHub Actions

Hosting

Azure

Application Architecture

The application follows a client-server architecture.

       User
        |
        v
  React + Vite
    Frontend
        |
        | HTTP Requests
        v
  ASP.NET Core Web API
        |
        | Entity Framework Core
        v
      Azure SQL

The frontend communicates with the backend through API requests. The backend handles application logic, authentication and database operations.

Project Structure

The repository contains the following main areas:

COM619/
│
├── frontend/              # React and Vite application
│
├── backend/
│   ├── RecipeHub.Api/     # ASP.NET Core API
│   ├── RecipeHub.Core/    # Core entities and domain logic
│   └── RecipeHub.Infrastructure/
│                           # Database and identity infrastructure
│
├── tests/
│   └── RecipeHub.Api.Tests/
│                           # Backend API tests
│
└── .github/
    └── workflows/         # GitHub Actions workflows

Running the Application Locally




1. Clone the repository

git clone https://github.com/Devops-Leftovers/COM619.git
cd COM619

2. Start the backend

Configure the required local application settings, including:

ConnectionStrings:DefaultConnection

Jwt:Key

Jwt:Issuer

Jwt:Audience

For local JWT configuration, .NET User Secrets can be used to avoid committing secrets to Git.

Run the API:

dotnet run --project backend/RecipeHub.Api

The terminal will display the local API address.

3. Start the frontend

Open a second terminal:

cd frontend
npm install
npm run dev

Vite will display the local frontend address.

The frontend uses the Vite proxy during local development when VITE_API_URL is not configured.

API Health Check

The backend exposes a health endpoint:

GET /health

This endpoint reports the health of the API and its configured database health check.

During automated tests, the API uses an in-memory database rather than a live Azure SQL database.

Running Backend Tests

From the repository root:

dotnet test tests/RecipeHub.Api.Tests

Azure Deployment

RecipeHub uses Azure Static Web Apps for the frontend and Azure App Service for the backend API.

Frontend deployment

Add the Static Web Apps deployment token as a GitHub Actions repository secret:

AZURE_STATIC_WEB_APPS_API_TOKEN

CI publishes frontend/dist on pushes to main when the secret is present.

Microsoft Static Web Apps build configuration

Backend CORS configuration

On the API App Service, configure:

Cors__AllowedOrigins__0

Set its value to the exact HTTPS origin shown in Azure Static Web Apps, without a trailing slash. Use additional numbered entries for additional trusted origins.

Deploy the API version that reads these settings.

Microsoft App Service application settings

API URL configuration

The CI build embeds the following API URL by default:

https://recipehub-api-lucianc-dfbpdvadcndkerhz.switzerlandnorth-01.azurewebsites.net

To use another API URL, configure the GitHub Actions repository variable:

VITE_API_URL

Then deploy a fresh frontend build.

Leave VITE_API_URL unset for local development to use the Vite proxy.

Project Development

RecipeHub is developed collaboratively using GitHub.

Development work is organised through issues, feature branches and pull requests to support code review and collaboration.

Licence

Licensed under the Apache License, Version 2.0. See the repository's licence information for details.