# Infraestructura (Phase 1)

## Alcance
Plantillas base para recursos Azure en **Spain Central** con foco en bajo costo y guardrails.

## Cost guardrails
- **Presupuesto mensual target**: USD 45
- **Alertas**: 50% / 90% / 100% del presupuesto
- **Autoscale**: deshabilitado o estrictamente limitado (App Service B1 con 1 instancia)

## Recursos previstos
- **Static Web Apps**: Free
- **App Service**: Linux Basic B1
- **PostgreSQL Flexible Server**: Burstable B1ms
- **Key Vault**: Standard

## Región
- `spaincentral`
