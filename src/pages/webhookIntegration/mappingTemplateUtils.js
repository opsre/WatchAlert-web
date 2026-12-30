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
      },
    ],
  },
};

export const getDefaultMappingSample = () => {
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

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const toEntries = (map) =>
  Object.entries(map || {}).map(([key, value]) => ({ key, value }));

const joinPath = (prefix, key) => (prefix ? `${prefix}.${key}` : key);

const collectArrayPaths = (node, prefix, depth, result) => {
  if (depth > 4 || !isPlainObject(node)) {
    return;
  }
  Object.entries(node).forEach(([key, value]) => {
    const path = joinPath(prefix, key);
    if (
      Array.isArray(value) &&
      value.some((item) => isPlainObject(item)) &&
      value.length > 0
    ) {
      result.push({ path, items: value });
      return;
    }
    if (isPlainObject(value)) {
      collectArrayPaths(value, path, depth + 1, result);
    }
  });
};

const pickAlertContainer = (root) => {
  const candidates = [];
  collectArrayPaths(root, "", 0, candidates);
  if (candidates.length > 0) {
    const preferredKeys = [
      "alerts",
      "items",
      "events",
      "records",
      "results",
      "data",
      "list",
    ];
    const score = (candidate) => {
      const last = candidate.path.split(".").pop() || "";
      const index = preferredKeys.indexOf(last.toLowerCase());
      return (index === -1 ? preferredKeys.length : index) * 10 +
        candidate.path.split(".").length;
    };
    candidates.sort((a, b) => score(a) - score(b));
    const best = candidates[0];
    const alert = best.items.find((item) => isPlainObject(item)) || {};
    return { alertListPath: best.path, alert };
  }
  if (isPlainObject(root)) {
    return { alertListPath: "", alert: root };
  }
  return { alertListPath: "", alert: {} };
};

const findDirectKey = (object, candidates) => {
  const keys = Object.keys(object || {});
  for (const candidate of candidates) {
    const matched = keys.find((key) => key.toLowerCase() === candidate);
    if (matched && !isPlainObject(object[matched]) && !Array.isArray(object[matched])) {
      return matched;
    }
  }
  return "";
};

const findObjectKey = (object, candidates) => {
  const keys = Object.keys(object || {});
  for (const candidate of candidates) {
    const matched = keys.find((key) => key.toLowerCase() === candidate);
    if (matched && isPlainObject(object[matched])) {
      return matched;
    }
  }
  return "";
};

const mapStatusValue = (value) => {
  const text = String(value ?? "").toLowerCase();
  if (/resolv|recover|closed|ok|normal|clear|inactive|up|success/.test(text)) {
    return "recovered";
  }
  return "alerting";
};

const mapSeverityValue = (value) => {
  const text = String(value ?? "").toLowerCase();
  if (/p0|critical|fatal|emergency|urgent|disaster/.test(text)) {
    return "P0";
  }
  if (/p1|warning|warn|error|major|high/.test(text)) {
    return "P1";
  }
  return "P2";
};

const detectTimeFormats = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return [Math.abs(value) >= 1e12 ? "unixMilli" : "unix"];
  }
  if (typeof value === "string") {
    if (/^\d+$/.test(value.trim())) {
      return [value.trim().length >= 13 ? "unixMilli" : "unix"];
    }
    if (/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(value)) {
      return ["rfc3339"];
    }
  }
  return ["rfc3339"];
};

// 列出样例中可选的告警数组路径（含根对象）
export const listSampleArrayPaths = (sample) => {
  if (!isPlainObject(sample)) {
    return [""];
  }
  const candidates = [];
  collectArrayPaths(sample, "", 0, candidates);
  const paths = candidates.map((item) => item.path);
  return ["", ...Array.from(new Set(paths))];
};

// 列出单条告警对象内所有可选字段路径及当前样例值
export const listSampleFields = (sample, alertListPath) => {
  const items = getMappingAlertItems(sample, alertListPath || "");
  const alert = items.find((item) => isPlainObject(item));
  if (!alert) {
    return [];
  }
  const fields = [];
  const walk = (object, prefix, depth) => {
    if (depth > 6) {
      return;
    }
    Object.entries(object).forEach(([key, value]) => {
      const path = joinPath(prefix, key);
      if (Array.isArray(value)) {
        return;
      }
      if (isPlainObject(value)) {
        fields.push({ path, value, isObject: true });
        walk(value, path, depth + 1);
      } else {
        fields.push({ path, value, isObject: false });
      }
    });
  };
  walk(alert, "", 0);
  return fields;
};

// 根据实际收到的 Webhook JSON 推断映射配置，供用户在其基础上微调
export const inferMappingFromSample = (sample) => {
  const { alertListPath, alert } = pickAlertContainer(sample);
  // 映射字段路径均相对于单条告警对象，不包含告警列表路径前缀
  const prefix = "";

  const labelsKey = findObjectKey(alert, ["labels", "tags"]);
  const labelsObject = labelsKey ? alert[labelsKey] : null;
  const annotationsKey = findObjectKey(alert, [
    "annotations",
    "notes",
    "metadata",
    "details",
  ]);
  const labelLookup = (names) => {
    if (!labelsObject) {
      return "";
    }
    const key = findDirectKey(labelsObject, names);
    return key ? `${joinPath(prefix, labelsKey)}.${key}` : "";
  };
  const directLookup = (names) => {
    const key = findDirectKey(alert, names);
    return key ? joinPath(prefix, key) : "";
  };

  const fieldName =
    labelLookup(["alertname", "name", "title", "rule", "alert"]) ||
    directLookup(["alertname", "name", "alert", "title", "rulename", "rule", "subject"]);
  const fieldStatus =
    directLookup(["status", "state", "alertstatus", "alert_status", "event", "eventtype"]) ||
    labelLookup(["status", "state"]);
  const fieldFingerprint = directLookup([
    "fingerprint",
    "alertid",
    "id",
    "uid",
    "uuid",
    "dedupkey",
    "dedup_key",
  ]);
  const fieldSeverity =
    labelLookup(["severity", "level", "priority"]) ||
    directLookup(["severity", "level", "priority", "grade"]);
  const fieldLabels = labelsKey ? joinPath(prefix, labelsKey) : "";
  const fieldAnnotations = annotationsKey ? joinPath(prefix, annotationsKey) : "";
  const fieldStartsAt = directLookup([
    "startsat",
    "startat",
    "starttime",
    "starts_at",
    "start_time",
    "activetime",
    "activeat",
    "since",
    "firedat",
    "timestamp",
  ]);
  const fieldEndsAt = directLookup([
    "endsat",
    "endat",
    "endtime",
    "ends_at",
    "end_time",
    "resolvedat",
    "recoverytime",
    "finishedat",
  ]);

  const actualStatus = fieldStatus ? getMappingPathValue(sample, fieldStatus) : undefined;
  const statusMapping = { firing: "alerting", resolved: "recovered" };
  if (actualStatus !== undefined && actualStatus !== null && actualStatus !== "") {
    statusMapping[String(actualStatus)] = mapStatusValue(actualStatus);
  }

  const actualSeverity = fieldSeverity
    ? getMappingPathValue(sample, fieldSeverity)
    : undefined;
  const severityMapping = {
    critical: "P0",
    warning: "P1",
    info: "P2",
  };
  if (
    actualSeverity !== undefined &&
    actualSeverity !== null &&
    actualSeverity !== ""
  ) {
    severityMapping[String(actualSeverity)] = mapSeverityValue(actualSeverity);
  }

  const startsAtValue = fieldStartsAt
    ? getMappingPathValue(sample, fieldStartsAt)
    : undefined;

  return {
    alertListPath,
    fieldName,
    fieldStatus,
    fieldFingerprint,
    fingerprintFieldsText:
      fieldFingerprint || !fieldName ? "" : fieldName,
    fieldSeverity,
    fieldLabels,
    fieldAnnotations,
    fieldStartsAt,
    fieldEndsAt,
    nameFallback: fieldName ? "" : "webhook",
    statusMapping: toEntries(statusMapping),
    severityMapping: toEntries(severityMapping),
    timeFormats: detectTimeFormats(startsAtValue),
    requiredValues: [],
    labelMappings: [],
    annotationMappings: [],
  };
};
