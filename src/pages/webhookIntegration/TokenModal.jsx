import { Alert, Button, Input, Modal, Space, Typography, message } from "antd";
import { CopyOutlined } from "@ant-design/icons";

const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    message.success("已复制到剪贴板");
  } catch (error) {
    message.error("复制失败");
  }
};

export const TokenModal = ({ tokenInfo, onClose }) => {
  const ingestUrl = `${window.location.origin}/api/w8t/webhook/ingest`;
  const curlExample = tokenInfo
    ? `curl -X POST '${ingestUrl}' \\
  -H 'Authorization: Bearer ${tokenInfo.token}' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "version": "v1",
    "alerts": [{
      "name": "demo-alert",
      "status": "firing",
      "fingerprint": "demo-alert-001",
      "severity": "P1",
      "labels": {"service": "demo"},
      "annotations": {"summary": "Webhook demo alert"}
    }]
  }'`
    : "";

  return (
    <Modal
      title="接入 Token"
      open={Boolean(tokenInfo)}
      onCancel={onClose}
      width={820}
      footer={
        <Button type="primary" onClick={onClose}>
          我已保存
        </Button>
      }
      destroyOnClose
    >
      <Alert
        type="warning"
        showIcon
        message="请立即保存 Token"
        description="Token 仅在创建和轮换时展示一次。关闭后无法再次查看，轮换后旧 Token 会立即失效。"
        style={{ marginBottom: 20 }}
      />
      <Typography.Text strong>Token</Typography.Text>
      <Space.Compact style={{ width: "100%", marginTop: 8, marginBottom: 20 }}>
        <Input.TextArea
          value={tokenInfo?.token || ""}
          readOnly
          autoSize={{ minRows: 2, maxRows: 3 }}
        />
        <Button
          icon={<CopyOutlined />}
          onClick={() => copyText(tokenInfo.token)}
        />
      </Space.Compact>

      <Typography.Text strong>上报地址</Typography.Text>
      <Typography.Paragraph
        code
        copyable={{ text: ingestUrl }}
        style={{ marginTop: 8 }}
      >
        {ingestUrl}
      </Typography.Paragraph>

      <Space
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 8,
        }}
      >
        <Typography.Text strong>firing 示例</Typography.Text>
        <Button
          size="small"
          icon={<CopyOutlined />}
          onClick={() => copyText(curlExample)}
        >
          复制 curl
        </Button>
      </Space>
      <Input.TextArea
        value={curlExample}
        readOnly
        autoSize={{ minRows: 13, maxRows: 18 }}
      />
      <Typography.Text
        type="secondary"
        style={{ display: "block", marginTop: 12 }}
      >
        将 status 改为 resolved，并保持 name 和 fingerprint
        不变，即可恢复该告警。
      </Typography.Text>
    </Modal>
  );
};
