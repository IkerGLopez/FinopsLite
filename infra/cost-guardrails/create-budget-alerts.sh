#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./create-budget-alerts.sh <resource-group-name> <contact-email> [budget-name]

RG_NAME="${1:-}"
CONTACT_EMAIL="${2:-}"
BUDGET_NAME="${3:-finopslite-rg-budget-monthly}"

if [[ -z "$RG_NAME" || -z "$CONTACT_EMAIL" ]]; then
  echo "Usage: $0 <resource-group-name> <contact-email> [budget-name]"
  exit 1
fi

SUBSCRIPTION_ID="$(az account show --query id -o tsv)"
SCOPE="/subscriptions/${SUBSCRIPTION_ID}/resourceGroups/${RG_NAME}"
START_DATE="$(date +%Y-%m-01)"

echo "Creating/updating budget '${BUDGET_NAME}' on scope: ${SCOPE}"

az consumption budget create \
  --budget-name "$BUDGET_NAME" \
  --scope "$SCOPE" \
  --amount 45 \
  --category Cost \
  --time-grain Monthly \
  --start-date "$START_DATE" \
  --notifications "{
    \"actual-50\": {
      \"enabled\": true,
      \"operator\": \"GreaterThan\",
      \"threshold\": 50,
      \"contactEmails\": [\"${CONTACT_EMAIL}\"]
    },
    \"actual-90\": {
      \"enabled\": true,
      \"operator\": \"GreaterThan\",
      \"threshold\": 90,
      \"contactEmails\": [\"${CONTACT_EMAIL}\"]
    },
    \"actual-100\": {
      \"enabled\": true,
      \"operator\": \"GreaterThan\",
      \"threshold\": 100,
      \"contactEmails\": [\"${CONTACT_EMAIL}\"]
    }
  }"

echo "Budget guardrails configured (USD 45, thresholds 50/90/100)."
