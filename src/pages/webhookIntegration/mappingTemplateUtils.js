const genericSample = {
  version: "v1",
  alerts: [
    {
      name: "checkout-error-budget",
      status: "firing",
      fingerprint: "checkout-prod-error-budget",
      severity: "critical",
      labels: { service: "checkout", env: "prod" },
      annotations: { summary: "Checkout error budget is exhausted" },
      startsAt: "2026-12-17T08:00:00Z",
    },
  ],
};

const grafanaSample = {
  receiver: "watchalert",
  status: "firing",
  alerts: [
    {
      status: "firing",
      labels: {
        alertname: "high-cpu-usage",
        severity: "critical",
        service: "checkout",
      },
      annotations: { summary: "CPU usage is above 90%" },
      startsAt: "2026-12-17T08:00:00Z",
      endsAt: "0001-01-01T00:00:00Z",
      generatorURL: "https://grafana.example.com/alerting/high-cpu",
      fingerprint: "grafana-cpu-001",
      values: { A: 92.5 },
      dashboardURL: "https://grafana.example.com/d/demo",
      panelURL: "https://grafana.example.com/d/demo?panelId=1",
    },
  ],
  truncatedAlerts: 0,
};

const customSample = {
  payload: {
    items: [
      {
        meta: {
          rule: "custom-cpu",
          cluster: "prod-a",
          service: "checkout",
          state: "open",
          level: "urgent",
          tags: { env: "prod" },
          notes: { summary: "Custom webhook example" },
          activeSince: 1781712000,
        },
        links: { runbook: "https://example.com/runbook" },
      },
    ],
  },
};

export const getDefaultMappingSample = (templateId, sourceType) => {
  if (templateId === "wmt-builtin-grafana" || sourceType === "grafana") {
    return grafanaSample;
  }
  if (templateId === "wmt-builtin-generic-v1" || sourceType === "generic") {
    return genericSample;
  }
  return customSample;
};

export const formatMappingSample = (sample) =>
  JSON.stringify(sample || customSample, null, 2);

export const getMappingPathValue = (object, path) => {
  if (!path) {
    return undefined;
  }
  let current = object;
  for (const part of path.split(".")) {
    if (
      current === null ||
      typeof current !== "object" ||
      Array.isArray(current) ||
      !(part in current)
    ) {
      return undefined;
    }
    current = current[part];
    if (current === null) {
      return undefined;
    }
  }
  return current;
};

export const getMappingAlertItems = (sample, alertListPath) => {
  if (!sample || typeof sample !== "object" || Array.isArray(sample)) {
    return [];
  }
  if (!alertListPath) {
    return [sample];
  }
  const alerts = getMappingPathValue(sample, alertListPath);
  return Array.isArray(alerts) ? alerts : [];
};

export const formatMappingValue = (value) => {
  if (value === undefined || value === null || value === "") {
    return "-";
  }
  if (typeof value === "string") {
    return value;
  }
  return JSON.stringify(value);
};
