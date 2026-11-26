# COM619

## RecipeHub on Azure

1. Set `VITE_API_URL` in the Static Web Apps **frontend build step** to `https://recipehub-api-lucianc-dfbpdvadcndkerhz.switzerlandnorth-01.azurewebsites.net`. Vite embeds this public URL at build time. Publish the rebuilt frontend after setting it. [Static Web Apps configuration](https://learn.microsoft.com/en-us/azure/static-web-apps/configuration-overview)
2. On the API App Service, set the application setting `Cors__AllowedOrigins__0` to the exact HTTPS origin of the frontend, such as `https://your-site.azurestaticapps.net`, without a trailing slash. Use extra numbered entries for additional trusted origins. Deploy the API version that reads these settings. [App Service application settings](https://learn.microsoft.com/en-us/azure/app-service/web-sites-configure)

Leave `VITE_API_URL` unset for local development to use the Vite proxy, or for a deployment with an Azure-linked backend that serves `/api` from the frontend origin.
