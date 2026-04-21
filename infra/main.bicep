targetScope = 'subscription'

param location string = 'spaincentral'
param resourceGroupName string = 'rg-finopslite-prod'
@allowed([
  1
])
param appServicePlanCapacity int = 1

resource rg 'Microsoft.Resources/resourceGroups@2022-09-01' = {
  name: resourceGroupName
  location: location
}

resource staticWebApp 'Microsoft.Web/staticSites@2023-01-01' = {
  name: 'swa-finopslite'
  location: location
  sku: {
    name: 'Free'
    tier: 'Free'
  }
  properties: {}
}

resource appServicePlan 'Microsoft.Web/serverfarms@2022-09-01' = {
  name: 'asp-finopslite'
  location: location
  sku: {
    name: 'B1'
    tier: 'Basic'
    capacity: appServicePlanCapacity
  }
  properties: {
    perSiteScaling: false
  }
}

resource appService 'Microsoft.Web/sites@2022-09-01' = {
  name: 'api-finopslite'
  location: location
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'NODE|20-lts'
      minTlsVersion: '1.2'
    }
  }
}

resource postgres 'Microsoft.DBforPostgreSQL/flexibleServers@2022-12-01' = {
  name: 'pg-finopslite'
  location: location
  sku: {
    name: 'B_Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    version: '15'
    storage: {
      storageSizeGB: 32
    }
    backup: {
      backupRetentionDays: 7
    }
    highAvailability: {
      mode: 'Disabled'
    }
  }
}

resource keyVault 'Microsoft.KeyVault/vaults@2023-02-01' = {
  name: 'kv-finopslite'
  location: location
  properties: {
    tenantId: subscription().tenantId
    sku: {
      name: 'standard'
      family: 'A'
    }
    accessPolicies: []
    enabledForDeployment: false
    enabledForTemplateDeployment: false
    enabledForDiskEncryption: false
    enableRbacAuthorization: true
  }
}

output resourceGroupId string = rg.id
