#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./show-budget-alerts.sh <resource-group-name> [budget-name]

RG_NAME="${1:-}"
BUDGET_NAME="${2:-finopslite-rg-budget-monthly}"

if [[ -z "$RG_NAME" ]]; then
  echo "Usage: $0 <resource-group-name> [budget-name]"
  exit 1
fi

SUBSCRIPTION_ID="$(az account show --query id -o tsv)"
SCOPE="/subscriptions/${SUBSCRIPTION_ID}/resourceGroups/${RG_NAME}"

az consumption budget show \
  --budget-name "$BUDGET_NAME" \
  --scope "$SCOPE" \
  --output json
