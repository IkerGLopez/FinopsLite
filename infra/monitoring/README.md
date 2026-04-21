# Monitoring alert templates

Plantillas mínimas para Azure Monitor sobre App Service backend:

- `appservice-5xx-alert.bicep`: alerta por errores HTTP 5xx (`Http5xx`).
- `appservice-latency-alert.bicep`: alerta por latencia (`AverageResponseTime`).

## Parámetros esperados

- `appServiceResourceId`: ID del recurso `Microsoft.Web/sites` (ej. `api-finopslite`).
- `actionGroupResourceId`: ID de un Action Group existente para notificaciones.

## Ejemplo de despliegue

```bash
az deployment group create \
  --resource-group "rg-finopslite-prod" \
  --template-file "infra/monitoring/appservice-5xx-alert.bicep" \
  --parameters \
    appServiceResourceId="/subscriptions/<SUB>/resourceGroups/rg-finopslite-prod/providers/Microsoft.Web/sites/api-finopslite" \
    actionGroupResourceId="/subscriptions/<SUB>/resourceGroups/rg-finopslite-prod/providers/microsoft.insights/actionGroups/ag-finopslite"

az deployment group create \
  --resource-group "rg-finopslite-prod" \
  --template-file "infra/monitoring/appservice-latency-alert.bicep" \
  --parameters \
    appServiceResourceId="/subscriptions/<SUB>/resourceGroups/rg-finopslite-prod/providers/Microsoft.Web/sites/api-finopslite" \
    actionGroupResourceId="/subscriptions/<SUB>/resourceGroups/rg-finopslite-prod/providers/microsoft.insights/actionGroups/ag-finopslite"
```
