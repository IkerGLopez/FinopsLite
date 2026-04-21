# Manual Deploy Guide (MVP)

Guía práctica para desplegar **SWA + App Service + PostgreSQL Flexible + Key Vault** en Azure con foco en bajo costo.

## 1) Prerrequisitos

- Azure CLI instalado (`az version`)
- Node.js 20+ y pnpm (para publicar frontend/backend desde este repo)
- Suscripción Azure con permisos para crear recursos y presupuestos

Login:

```bash
az login
az account set --subscription "<SUBSCRIPTION_ID_OR_NAME>"
```

Variables sugeridas:

```bash
export LOCATION="spaincentral"
export RG="rg-finopslite-prod"
export SWA_NAME="swa-finopslite"
export PLAN_NAME="asp-finopslite"
export APP_NAME="api-finopslite"
export PG_NAME="pg-finopslite"
export KV_NAME="kv-finopslite"
```

> Nota: algunos nombres deben ser globalmente únicos en Azure. Ajustalos si ya están en uso.

## 2) Crear recursos base (infra)

Opción recomendada (Bicep):

```bash
az deployment sub create \
  --location "$LOCATION" \
  --template-file ./infra/main.bicep \
  --parameters location="$LOCATION" resourceGroupName="$RG" appServicePlanCapacity=1
```

Validar recursos:

```bash
az resource list --resource-group "$RG" --output table
```

## 3) Configurar PostgreSQL Flexible

Crear admin y abrir acceso temporal desde tu IP:

```bash
export PG_ADMIN_USER="finopsadmin"
export PG_ADMIN_PASSWORD="<STRONG_PASSWORD>"

az postgres flexible-server update \
  --resource-group "$RG" \
  --name "$PG_NAME" \
  --admin-user "$PG_ADMIN_USER" \
  --admin-password "$PG_ADMIN_PASSWORD"

MY_IP=$(az rest --method get --url https://ifconfig.me 2>/dev/null || curl -s ifconfig.me)
az postgres flexible-server firewall-rule create \
  --resource-group "$RG" \
  --name "$PG_NAME" \
  --rule-name "allow-local-dev" \
  --start-ip-address "$MY_IP" \
  --end-ip-address "$MY_IP"
```

Crear DB inicial:

```bash
az postgres flexible-server db create \
  --resource-group "$RG" \
  --server-name "$PG_NAME" \
  --database-name "finopslite"
```

## 4) Guardar secretos en Key Vault

```bash
az keyvault secret set --vault-name "$KV_NAME" --name "db-host" --value "${PG_NAME}.postgres.database.azure.com"
az keyvault secret set --vault-name "$KV_NAME" --name "db-name" --value "finopslite"
az keyvault secret set --vault-name "$KV_NAME" --name "db-user" --value "${PG_ADMIN_USER}"
az keyvault secret set --vault-name "$KV_NAME" --name "db-password" --value "$PG_ADMIN_PASSWORD"
```

## 5) Publicar backend (App Service)

Configurar runtime Node 20 y app settings mínimas:

```bash
az webapp config set --resource-group "$RG" --name "$APP_NAME" --linux-fx-version "NODE|20-lts"
az webapp config appsettings set \
  --resource-group "$RG" \
  --name "$APP_NAME" \
  --settings \
    "NODE_ENV=production" \
    "DB_HOST=${PG_NAME}.postgres.database.azure.com" \
    "DB_PORT=5432" \
    "DB_USER=${PG_ADMIN_USER}" \
    "DB_NAME=finopslite" \
    "DB_SSL=true" \
    "AZURE_KEY_VAULT_URL=https://${KV_NAME}.vault.azure.net/" \
    "AZURE_KEY_VAULT_SECRET_PREFIX=finopslite" \
    "AZURE_USE_MANAGED_IDENTITY=true" \
    "APPLICATIONINSIGHTS_CONNECTION_STRING=<APPINSIGHTS_CONNECTION_STRING>" \
    "APPINSIGHTS_SAMPLING_PERCENTAGE=50"

# Asignar identidad administrada al App Service y permisos de lectura sobre secretos
APP_PRINCIPAL_ID=$(az webapp identity assign --resource-group "$RG" --name "$APP_NAME" --query principalId -o tsv)
az role assignment create \
  --assignee-object-id "$APP_PRINCIPAL_ID" \
  --assignee-principal-type ServicePrincipal \
  --role "Key Vault Secrets User" \
  --scope "/subscriptions/$(az account show --query id -o tsv)/resourceGroups/${RG}/providers/Microsoft.KeyVault/vaults/${KV_NAME}"
```

Deploy por zip (manual y simple):

```bash
pnpm --filter @finopslite/backend install
pnpm --filter @finopslite/backend pack

# Ajustá el nombre final del tgz según salida de pnpm pack
az webapp deployment source config-zip \
  --resource-group "$RG" \
  --name "$APP_NAME" \
  --src "./backend/finopslite-backend-0.0.0.tgz"
```

Probar health:

```bash
curl "https://${APP_NAME}.azurewebsites.net/health"
```

## 6) Publicar frontend (Static Web Apps)

Crear deployment token:

```bash
SWA_TOKEN=$(az staticwebapp secrets list --name "$SWA_NAME" --query properties.apiKey -o tsv)
```

Build + deploy con SWA CLI:

```bash
pnpm --filter @finopslite/frontend install
pnpm --filter @finopslite/frontend run build

npx @azure/static-web-apps-cli deploy \
  "./frontend/dist" \
  --deployment-token "$SWA_TOKEN" \
  --env production
```

## 7) Configurar frontend para apuntar al backend

En SWA, definir variable de entorno (o configuración de runtime) para API base URL:

```text
FINOPSLITE_API_BASE_URL=https://api-finopslite.azurewebsites.net
```

## 8) Post-deploy checklist

- `GET /health` responde `200`
- Frontend carga y consume backend
- Secretos en Key Vault (sin credenciales en repo)
- Cost guardrails aplicados (`infra/cost-guardrails`)
