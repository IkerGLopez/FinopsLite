# FinopsLite

A minimal, low-cost Azure-hosted application for tracking and managing cloud spending. Built with a focus on keeping monthly infrastructure costs under **USD 45** while maintaining production-grade observability.

## Architecture Overview

FinopsLite follows a **monorepo workspace** structure with four main packages:

```
FinopsLite/
├── frontend/          # React 19 SPA (feature-first, feature: health)
├── backend/           # Node.js + Express (Clean Architecture, feature: health)
├── shared/            # Shared TypeScript types (e.g. HealthResponse)
├── infra/             # Azure Bicep templates, cost guardrails, monitoring alerts
├── .github/workflows/ # CI/CD: SWA deploy (frontend), App Service deploy (backend)
└── docs/              # Project documentation
```

### Backend (`/backend`)
- **Runtime**: Node.js with Express 4
- **Architecture**: Clean Architecture — features, shared infrastructure, config, server
- **Config**: Zod-validated env vars + Azure Key Vault secret resolution via Managed Identity
- **Database**: PostgreSQL Flexible Server (via `pg` pool)
- **Observability**: Application Insights SDK + HTTP request logging middleware

### Frontend (`/frontend`)
- **Runtime**: React 19 (standalone components, hooks)
- **Structure**: Feature-first (`src/features/health`)
- **API client**: Shared client under `src/shared/api`
- **E2E tests**: Playwright (`e2e/health.spec.ts`)

### Infrastructure (`/infra`)
- **Region**: `spaincentral`
- **Resources**: Static Web Apps (Free) + App Service B1 + Postgres B1ms + Key Vault Standard
- **Cost guardrails**: Azure CLI scripts for budget alerts at 50/90/100% of USD 45
- **Monitoring**: Bicep alert templates for 5xx errors and average response time

### Shared (`/shared`)
- TypeScript types consumed by both frontend and backend (e.g. `HealthResponse`)

## Cost Targets

| Resource | SKU | Est. Monthly (USD) |
|----------|-----|-------------------|
| Static Web Apps | Free | $0 |
| App Service | Linux Basic B1 | ~$13 |
| PostgreSQL Flexible | Burstable B1ms | ~$17 |
| Key Vault | Standard | ~$3 |
| Application Insights | Pay-as-you-go | ~$2 |
| **Total** | | **~$35** (target: ≤ $45) |

### Budget Alerts
- **50%** → notification at $22.50
- **90%** → notification at $40.50
- **100%** → notification at $45.00

All alerts are scoped to the resource group and sent via email.

## 3-Month Roadmap

### Month 1 — Foundation (✅ Complete)
- [x] Monorepo workspace with pnpm
- [x] Backend Clean Architecture skeleton with config validation
- [x] `GET /health` endpoint + frontend health page
- [x] Shared types between FE and BE
- [x] PostgreSQL connection module
- [x] Infrastructure templates (Bicep) for all Azure resources
- [x] Cost guardrails: budget + alert scripts
- [x] Manual deploy guide

### Month 2 — Hardening (✅ Complete)
- [x] GitHub Actions CI/CD workflows (SWA + App Service)
- [x] Key Vault integration via Managed Identity
- [x] Application Insights + HTTP logging middleware
- [x] Monitoring alert templates (5xx + latency)
- [x] Backend unit tests (config, secrets bootstrap)
- [x] Frontend Playwright e2e for `/health`

### Month 3 — Cost Features (Planned)
- [ ] Azure Cost Management API integration (ingest daily cost data)
- [ ] Cost dashboard UI (charts, trend analysis)
- [ ] Budget recommendation engine
- [ ] Multi-subscription support
- [ ] Export reports (CSV/PDF)

## Quick Start

### Prerequisites
- **Node.js** 20+ and **pnpm** 9+
- **Azure CLI** (for infrastructure deployment)
- **Playwright** browsers (`npx playwright install` — for e2e tests)

### Install
```bash
pnpm install
```

### Run Backend
```bash
# Set required env vars
export DB_HOST=localhost DB_USER=admin DB_NAME=finops

pnpm --filter @finopslite/backend dev
```
Server starts on `http://localhost:3000`. Health endpoint: `GET /health`

### Run Frontend
```bash
pnpm --filter @finopslite/frontend dev
```

### Run Tests
```bash
# Backend unit tests
pnpm --filter @finopslite/backend test

# Frontend e2e tests (requires running backend)
pnpm --filter @finopslite/frontend e2e
```

### Lint & Typecheck
```bash
pnpm --filter @finopslite/backend lint
pnpm --filter @finopslite/backend typecheck
pnpm --filter @finopslite/frontend lint
pnpm --filter @finopslite/frontend typecheck
```

### Deploy
See [`infra/manual-deploy.md`](infra/manual-deploy.md) for step-by-step Azure deployment instructions.
