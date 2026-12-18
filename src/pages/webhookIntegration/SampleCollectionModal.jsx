import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  Input,
  Modal,
  Select,
  Space,
  Spin,
  Typography,
} from "antd";
import {
  WebhookIntegrationGetSample,
  WebhookIntegrationStartSample,
  WebhookIntegrationStopSample,
} from "../../api/webhookIntegration";
import { MappingPreviewModal } from "./MappingPreviewModal";

export const SampleCollectionModal = ({
  integration,
  templates = [],
  onClose,
}) => {
  const [ttlSeconds, setTtlSeconds] = useState(300);
  const [sample, setSample] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [operating, setOperating] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);

  const loadSample = useCallback(async () => {
    if (!integration?.id) {
      return;
    }
    setLoading(true);
    try {
      const res = await WebhookIntegrationGetSample({ id: integration.id });
      if (res?.code === 200) {
        setSample(res.data);
      }
    } finally {
      setLoading(false);
    }
  }, [integration?.id]);

  useEffect(() => {
    if (!integration) {
      return;
    }
    setTtlSeconds(300);
    setExpiresAt(null);
    setPreviewVisible(false);
    loadSample();
  }, [integration, loadSample]);

  const handleStart = async () => {
    setOperating(true);
    try {
      const res = await WebhookIntegrationStartSample({
        id: integration.id,
        ttlSeconds,
      });
      if (res?.code === 200) {
        setExpiresAt(res.data.expiresAt);
        setSample({ found: false });
      }
    } finally {
      setOperating(false);
    }
  };

  const handleStop = async () => {
    setOperating(true);
    try {
      const res = await WebhookIntegrationStopSample({ id: integration.id });
      if (res?.code === 200) {
        setExpiresAt(null);
        setSample({ found: false });
      }
    } finally {
      setOperating(false);
    }
  };

  const sampleUrl = `${window.location.origin}/api/w8t/webhook/sample`;

  return (
    <>
      <Modal
        title={`在线样例：${integration?.name || ""}`}
        open={Boolean(integration)}
        onCancel={onClose}
        width={900}
        destroyOnClose
        footer={<Button onClick={onClose}>关闭</Button>}
      >
        <Alert
          type="info"
          showIcon
          message="采集期间只保存最近一份样例，不生成正式事件或通知"
          description="发送方使用正式上报相同的 Bearer Token，但 URL 改为下方样例地址。有效期结束后样例自动删除。"
          style={{ marginBottom: 16 }}
        />
        {!integration?.enabled && (
          <Alert
            type="warning"
            showIcon
            message="该 Webhook 已禁用，请先启用再采集"
            style={{ marginBottom: 16 }}
          />
        )}
        <Space wrap style={{ marginBottom: 16 }}>
          <span>采集有效期</span>
          <Select
            value={ttlSeconds}
            onChange={setTtlSeconds}
            options={[
              { value: 60, label: "1 分钟" },
              { value: 300, label: "5 分钟" },
              { value: 600, label: "10 分钟" },
            ]}
            style={{ width: 120 }}
          />
          <Button
            type="primary"
            style={{ backgroundColor: "#000000" }}
            loading={operating}
            disabled={!integration?.enabled}
            onClick={handleStart}
          >
            开启或重置采集窗口
          </Button>
          <Button loading={operating} onClick={handleStop}>
            停止采集
          </Button>
          <Button loading={loading} onClick={loadSample}>
            刷新样例
          </Button>
        </Space>
        {expiresAt && (
          <Typography.Paragraph type="secondary">
            当前采集窗口预计于 {new Date(expiresAt * 1000).toLocaleString()}{" "}
            过期
          </Typography.Paragraph>
        )}
        <Typography.Text strong>样例采集地址</Typography.Text>
        <Typography.Paragraph code copyable={{ text: sampleUrl }}>
          {sampleUrl}
        </Typography.Paragraph>

        <Spin spinning={loading}>
          {sample?.found ? (
            <>
              <Typography.Text strong>
                最近样例（{new Date(sample.capturedAt * 1000).toLocaleString()}
                ）
              </Typography.Text>
              <Input.TextArea
                value={JSON.stringify(sample.sample, null, 2)}
                readOnly
                autoSize={{ minRows: 14, maxRows: 22 }}
                style={{ fontFamily: "monospace", marginTop: 8 }}
              />
              <Button
                type="primary"
                style={{ marginTop: 12, backgroundColor: "#000000" }}
                onClick={() => setPreviewVisible(true)}
              >
                使用此样例预览映射
              </Button>
            </>
          ) : (
            <Alert
              type="info"
              message={sample ? "暂未采集到样例" : "正在查询样例"}
              description="开启采集窗口并发送一份 JSON 后，点击“刷新样例”。"
            />
          )}
        </Spin>
      </Modal>
      <MappingPreviewModal
        visible={previewVisible}
        template={templates.find(
          (item) => item.id === integration?.mappingTemplateId,
        )}
        templateId={integration?.mappingTemplateId}
        defaultSeverity={integration?.defaultSeverity}
        initialSample={sample?.sample}
        onClose={() => setPreviewVisible(false)}
      />
    </>
  );
};
