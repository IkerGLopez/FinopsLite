targetScope = 'resourceGroup'

@description('Name of the metric alert resource.')
param alertName string = 'alert-finopslite-api-latency'

@description('Resource ID of the App Service web app (Microsoft.Web/sites).')
param appServiceResourceId string

@description('Resource ID of an existing Azure Monitor Action Group.')
param actionGroupResourceId string

@description('Average response time threshold in milliseconds.')
param thresholdMs int = 1200

resource alert 'Microsoft.Insights/metricAlerts@2018-03-01' = {
  name: alertName
  location: 'global'
  properties: {
    severity: 3
    enabled: true
    scopes: [
      appServiceResourceId
    ]
    evaluationFrequency: 'PT5M'
    windowSize: 'PT15M'
    targetResourceType: 'Microsoft.Web/sites'
    targetResourceRegion: 'spaincentral'
    criteria: {
      'odata.type': 'Microsoft.Azure.Monitor.SingleResourceMultipleMetricCriteria'
      allOf: [
        {
          criterionType: 'StaticThresholdCriterion'
          name: 'high-average-response-time'
          metricName: 'AverageResponseTime'
          metricNamespace: 'Microsoft.Web/sites'
          operator: 'GreaterThan'
          threshold: thresholdMs
          timeAggregation: 'Average'
        }
      ]
    }
    autoMitigate: true
    actions: [
      {
        actionGroupId: actionGroupResourceId
      }
    ]
    description: 'Triggers when backend latency is above acceptable baseline.'
  }
}
