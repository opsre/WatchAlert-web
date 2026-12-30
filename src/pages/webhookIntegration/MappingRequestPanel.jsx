import { useMemo } from "react";
import { Button, Card, Input, Space, Spin, Typography, message } from "antd";
import {
  CodeOutlined,
  CopyOutlined,
  FormatPainterOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { formatMappingSample } from "./mappingTemplateUtils";

const defaultIngestUrl = `${window.location.origin}/api/w8t/webhook/ingest/<故障中心ID>?t=<映射模版ID>`;
const shellQuote = (value) => `'${value.replace(/'/g, `'"'"'`)}'`;

export const MappingRequestPanel = ({
  sampleText,
  onSampleChange,
  onReset,
  ingestUrl: customIngestUrl,
  draft = false,
  sample = null,
  samplesLoading = false,
  onRefreshSamples,
  onUseLatestSample,
}) => {
  const ingestUrl = customIngestUrl || defaultIngestUrl;
  const parsed = useMemo(() => {
    try {
      return { sample: JSON.parse(sampleText), error: null };
    } catch (error) {
      return { sample: null, error: error.message };
    }
  }, [sampleText]);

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
    >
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
        {`Content-Type: application/json`}
      </pre>

      {draft && !sample ? (
        <div style={{ padding: "56px 0", textAlign: "center" }}>
          <Spin size="large" />
          <div style={{ marginTop: 14 }}>
            <Typography.Text strong style={{ fontSize: 14 }}>
              等待上报示例...
            </Typography.Text>
          </div>
          <div style={{ marginTop: 4 }}>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              使用上方上报地址发送一条测试告警，收到后会自动展示在这里并识别字段
            </Typography.Text>
          </div>
        </div>
      ) : (
        <>
          <Space
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <Typography.Text strong>告警字段示例</Typography.Text>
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
        </>
      )}
      {draft && sample && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginTop: 10,
          }}
        >
          <Typography.Text type="success" style={{ fontSize: 13 }}>
            已收到最新上报样例（
            {new Date(sample.receivedAt * 1000).toLocaleString()}
            ）
          </Typography.Text>
          <Button size="small" onClick={onUseLatestSample}>
            重新载入样例
          </Button>
        </div>
      )}
    </Card>
  );
};
