import { useState } from "react";
import { Alert, Card, Select, Space, Table, Tag, Typography } from "antd";
import { SwapRightOutlined } from "@ant-design/icons";
import {
  formatMappingValue,
  getMappingAlertItems,
  getMappingPathValue,
} from "./mappingTemplateUtils";

const fieldRows = [
  { key: "name", label: "name", description: "告警名称" },
  { key: "status", label: "status", description: "告警状态" },
  { key: "fingerprint", label: "fingerprint", description: "去重指纹" },
  { key: "severity", label: "severity", description: "告警等级" },
  { key: "labels", label: "labels", description: "标签对象" },
  { key: "annotations", label: "annotations", description: "注解对象" },
  { key: "startsAt", label: "startsAt", description: "开始时间" },
  { key: "endsAt", label: "endsAt", description: "恢复时间" },
];

const outputValue = (record, key) => {
  const value = record?.alert?.[key];
  if (["startsAt", "endsAt"].includes(key)) {
    return value
      ? `${new Date(value * 1000).toLocaleString()}（${value}）`
      : "-";
  }
  return formatMappingValue(value);
};

const wrappingTextStyle = {
  display: "block",
  width: "100%",
  fontFamily: "monospace",
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
  wordBreak: "break-all",
};

const CellValue = ({ value, missing }) => {
  const text = missing ? "未提供" : formatMappingValue(value);
  return (
    <Typography.Text
      type={missing ? "secondary" : undefined}
      style={wrappingTextStyle}
    >
      {text}
    </Typography.Text>
  );
};

export const MappingComparison = ({ config = {}, sample, result }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const items = getMappingAlertItems(sample, config.alertListPath || "");
  const safeIndex = Math.min(selectedIndex, Math.max(items.length - 1, 0));
  const item = items[safeIndex];
  const previewItem = result?.alerts?.[safeIndex];
  const fields = config.fieldMappings || {};

  if (!item || typeof item !== "object" || Array.isArray(item)) {
    return (
      <Card size="small" title="3. 字段映射对照" style={{ transform: "none" }}>
        <Alert
          type="info"
          showIcon
          message="暂无可对照的告警"
          description="请检查 JSON 和告警列表路径。列表路径应指向包含告警对象的数组。"
        />
      </Card>
    );
  }

  const fingerprintPaths = config.fingerprintFields || [];
  const fingerprintValues = Object.fromEntries(
    fingerprintPaths.map((path) => [path, getMappingPathValue(item, path)]),
  );

  const rows = fieldRows.map((field) => {
    const isCombinedFingerprint =
      field.key === "fingerprint" && !fields.fingerprint;
    const sourcePath = isCombinedFingerprint
      ? fingerprintPaths
      : fields[field.key];
    const rawValue = isCombinedFingerprint
      ? fingerprintValues
      : getMappingPathValue(item, fields[field.key]);
    return {
      key: field.key,
      sourcePath: Array.isArray(sourcePath)
        ? sourcePath.join("\n")
        : sourcePath,
      rawValue,
      target: field.label,
      description: field.description,
      output: outputValue(previewItem, field.key),
    };
  });

  Object.entries(config.labelMappings || {}).forEach(([name, path]) => {
    rows.push({
      key: `label-${name}`,
      sourcePath: path,
      rawValue: getMappingPathValue(item, path),
      target: `labels.${name}`,
      description: "额外 Label",
      output: formatMappingValue(previewItem?.alert?.labels?.[name]),
    });
  });
  Object.entries(config.annotationMappings || {}).forEach(([name, path]) => {
    rows.push({
      key: `annotation-${name}`,
      sourcePath: path,
      rawValue: getMappingPathValue(item, path),
      target: `annotations.${name}`,
      description: "额外 Annotation",
      output: formatMappingValue(previewItem?.alert?.annotations?.[name]),
    });
  });

  return (
    <Card
      size="small"
      style={{ transform: "none" }}
      title={
        <Space>
          <SwapRightOutlined />
          <span>3. 字段映射对照</span>
          <Tag
            color={result ? (result.valid ? "success" : "error") : "default"}
          >
            {result ? (result.valid ? "转换成功" : "存在错误") : "等待预览"}
          </Tag>
        </Space>
      }
      extra={
        items.length > 1 && (
          <Select
            size="small"
            value={safeIndex}
            onChange={setSelectedIndex}
            options={items.map((_, index) => ({
              value: index,
              label: `第 ${index + 1} 条告警`,
            }))}
            style={{ width: 130 }}
          />
        )
      }
    >
      <Typography.Paragraph type="secondary" style={{ fontSize: 12 }}>
        来源路径均相对于当前这一条告警；状态、等级和时间显示后端实际转换后的值，指纹组合显示最终哈希。
      </Typography.Paragraph>
      {Object.keys(config.requiredValues || {}).length > 0 && (
        <Alert
          type="warning"
          showIcon
          message="请求根对象还必须满足以下固定字段"
          description={
            <Space wrap size={4}>
              {Object.entries(config.requiredValues).map(([path, value]) => (
                <Tag key={path}>{`${path} = ${value}`}</Tag>
              ))}
            </Space>
          }
          style={{ marginBottom: 12 }}
        />
      )}
      <Table
        rowKey="key"
        size="small"
        dataSource={rows}
        pagination={false}
        scroll={{ x: 1050 }}
        columns={[
          {
            title: "请求字段路径",
            dataIndex: "sourcePath",
            width: 220,
            render: (path) =>
              path ? (
                <Typography.Text code style={wrappingTextStyle}>
                  {path}
                </Typography.Text>
              ) : (
                <Typography.Text type="secondary">未配置</Typography.Text>
              ),
          },
          {
            title: "当前样例原值",
            dataIndex: "rawValue",
            width: 240,
            render: (value) => (
              <CellValue value={value} missing={value === undefined} />
            ),
          },
          {
            title: "WatchAlert 字段",
            key: "target",
            width: 190,
            render: (_, record) => (
              <>
                <Typography.Text strong>{record.target}</Typography.Text>
                <div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {record.description}
                  </Typography.Text>
                </div>
              </>
            ),
          },
          {
            title: "转换结果",
            dataIndex: "output",
            width: 280,
            render: (value) => <CellValue value={value} />,
          },
        ]}
      />
    </Card>
  );
};
