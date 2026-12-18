import { useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Col,
  Modal,
  Row,
  Select,
  Space,
  Typography,
  message,
} from "antd";
import { WebhookMappingTemplatePreview } from "../../api/webhookMappingTemplate";
import { MappingComparison } from "./MappingComparison";
import { MappingPreviewResult } from "./MappingPreviewResult";
import { MappingRequestPanel } from "./MappingRequestPanel";
import {
  formatMappingSample,
  getDefaultMappingSample,
} from "./mappingTemplateUtils";

export const MappingPreviewModal = ({
  visible,
  template,
  templateId,
  defaultSeverity = "P2",
  initialSample,
  onClose,
}) => {
  const resolvedTemplateId = template?.id || templateId;
  const [sampleText, setSampleText] = useState("");
  const [severity, setSeverity] = useState(defaultSeverity);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);
  const previewHandler = useRef(null);

  const parsedSample = useMemo(() => {
    try {
      return JSON.parse(sampleText);
    } catch (error) {
      return null;
    }
  }, [sampleText]);

  useEffect(() => {
    requestId.current += 1;
    if (!visible) {
      setResult(null);
      setLoading(false);
      return;
    }
    setSampleText(
      formatMappingSample(
        initialSample || getDefaultMappingSample(resolvedTemplateId),
      ),
    );
    setSeverity(defaultSeverity || "P2");
    setResult(null);
  }, [visible, resolvedTemplateId, defaultSeverity, initialSample]);

  const executePreview = async (silent = false) => {
    let sample;
    try {
      sample = JSON.parse(sampleText);
    } catch (error) {
      setResult(null);
      if (!silent) {
        message.error("样例不是合法 JSON，请按请求面板中的提示修正");
      }
      return;
    }
    const currentRequestId = ++requestId.current;
    setLoading(true);
    try {
      const res = await WebhookMappingTemplatePreview(
        {
          templateId: resolvedTemplateId,
          defaultSeverity: severity,
          sample,
        },
        silent,
      );
      if (currentRequestId !== requestId.current) {
        return;
      }
      setResult(res?.code === 200 ? res.data : null);
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false);
      }
    }
  };
  previewHandler.current = executePreview;

  useEffect(() => {
    if (!visible || !resolvedTemplateId || !sampleText) {
      return;
    }
    const timer = window.setTimeout(() => {
      previewHandler.current?.(true);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [visible, resolvedTemplateId, sampleText, severity]);

  return (
    <Modal
      title={`映射结果预览${template?.name ? `：${template.name}` : ""}`}
      open={visible}
      onCancel={onClose}
      width="94vw"
      destroyOnClose
      footer={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography.Text type="secondary">
            修改 JSON 或缺省等级后自动预览，不会写入事件。
          </Typography.Text>
          <Space>
            <Button onClick={onClose}>关闭</Button>
            <Button
              type="primary"
              style={{ backgroundColor: "#000000" }}
              loading={loading}
              onClick={() => executePreview(false)}
            >
              重新预览
            </Button>
          </Space>
        </div>
      }
    >
      <Row gutter={16} align="top">
        <Col xs={24} xl={9}>
          <MappingRequestPanel
            sampleText={sampleText}
            onSampleChange={setSampleText}
            onReset={() =>
              setSampleText(
                formatMappingSample(
                  initialSample || getDefaultMappingSample(resolvedTemplateId),
                ),
              )
            }
          />
        </Col>
        <Col xs={24} xl={15}>
          <Space direction="vertical" style={{ width: "100%" }} size={16}>
            <div>
              <Typography.Text strong>缺省告警等级　</Typography.Text>
              <Select
                value={severity}
                onChange={setSeverity}
                options={[
                  { value: "P0", label: "P0" },
                  { value: "P1", label: "P1" },
                  { value: "P2", label: "P2" },
                ]}
                style={{ width: 160 }}
              />
            </div>
            <MappingComparison
              config={template?.config}
              sample={parsedSample}
              result={result}
            />
          </Space>
        </Col>
      </Row>
      <MappingPreviewResult result={result} />
    </Modal>
  );
};
