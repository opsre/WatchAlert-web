import { useMemo } from "react";
import { Alert, Button, Card, Input, Space, Typography, message } from "antd";
import {
  CodeOutlined,
  CopyOutlined,
  FormatPainterOutlined,
} from "@ant-design/icons";
import { formatMappingSample } from "./mappingTemplateUtils";

const ingestUrl = `${window.location.origin}/api/w8t/webhook/ingest`;
const shellQuote = (value) => `'${value.replace(/'/g, `'"'"'`)}'`;

export const MappingRequestPanel = ({
  sampleText,
  onSampleChange,
  onReset,
}) => {
  const parsed = useMemo(() => {
    try {
      return { sample: JSON.parse(sampleText), error: null };
    } catch (error) {
      return { sample: null, error: error.message };
    }
  }, [sampleText]);

  const curlExample = `curl -X POST ${shellQuote(ingestUrl)} \\
  -H 'Authorization: Bearer <WEBHOOK_TOKEN>' \\
  -H 'Content-Type: application/json' \\
  --data ${shellQuote(sampleText)}`;

  const handleFormat = () => {
    if (parsed.error) {
      message.error("JSON 格式不正确，暂时无法格式化");
      return;
    }
    onSampleChange(formatMappingSample(parsed.sample));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(curlExample);
      message.success("已复制 curl，请将 <WEBHOOK_TOKEN> 替换为实际 Token");
    } catch (error) {
      message.error("复制失败");
    }
  };

  return (
    <Card
      size="small"
      style={{ transform: "none" }}
      title={
        <Space>
          <CodeOutlined />
          <span>1. 发送方请求</span>
        </Space>
      }
      extra={
        <Button size="small" icon={<CopyOutlined />} onClick={handleCopy}>
          复制 curl
        </Button>
      }
    >
      <Alert
        type="info"
        showIcon
        message={
          <span style={{ fontSize: 14, fontWeight: 400 }}>
            Body 使用下方 JSON；Token 在创建 Webhook 后生成
          </span>
        }
        description={
          <span style={{ fontSize: 14 }}>
            模板只负责转换 Body，鉴权方式对所有模板相同。
          </span>
        }
        style={{ marginBottom: 12 }}
      />
      <div style={{ marginBottom: 8 }}>
        <Typography.Text strong>POST</Typography.Text>{" "}
        <Typography.Text code copyable={{ text: ingestUrl }}>
          {ingestUrl}
        </Typography.Text>
      </div>
      <pre
        style={{
          margin: "0 0 12px",
          padding: 10,
          background: "#fafafa",
          border: "1px solid #f0f0f0",
          borderRadius: 6,
          fontSize: 12,
          whiteSpace: "pre-wrap",
        }}
      >
        {`Authorization: Bearer <WEBHOOK_TOKEN>\nContent-Type: application/json`}
      </pre>

      <Space
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 8,
        }}
      >
        <Typography.Text strong>请求 Body（JSON）</Typography.Text>
        <Space size={4}>
          <Button
            size="small"
            icon={<FormatPainterOutlined />}
            onClick={handleFormat}
          >
            格式化
          </Button>
          {onReset && (
            <Button size="small" onClick={onReset}>
              重置示例
            </Button>
          )}
        </Space>
      </Space>
      <Input.TextArea
        value={sampleText}
        onChange={(event) => onSampleChange(event.target.value)}
        autoSize={{ minRows: 16, maxRows: 26 }}
        style={{ fontFamily: "monospace", fontSize: 12 }}
        status={parsed.error ? "error" : ""}
      />
      {parsed.error && (
        <Typography.Text type="danger" style={{ fontSize: 12 }}>
          JSON 格式错误：{parsed.error}
        </Typography.Text>
      )}
    </Card>
  );
};
