# COM619

## RecipeHub on Azure

1. Add the Static Web Apps deployment token as the GitHub Actions repository secret `AZURE_STATIC_WEB_APPS_API_TOKEN`. CI publishes `frontend/dist` on pushes to `main` when the secret is present. [Static Web Apps build configuration](https://learn.microsoft.com/en-us/azure/static-web-apps/build-configuration)
2. On the API App Service, set `Cors__AllowedOrigins__0` to the exact HTTPS origin shown in Static Web Apps, without a trailing slash. Use additional numbered entries for additional trusted origins. Deploy the API version that reads these settings. [App Service application settings](https://learn.microsoft.com/en-us/azure/app-service/web-sites-configure)

The CI build embeds `https://recipehub-api-lucianc-dfbpdvadcndkerhz.switzerlandnorth-01.azurewebsites.net` by default. To point it at another API, set the GitHub Actions repository variable `VITE_API_URL` and deploy a fresh build. Leave `VITE_API_URL` unset for local development to use the Vite proxy.
