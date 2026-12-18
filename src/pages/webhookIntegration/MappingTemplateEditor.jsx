import { useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Card,
  Checkbox,
  Col,
  Collapse,
  Drawer,
  Form,
  Input,
  message,
  Row,
  Select,
  Space,
  Typography,
} from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import {
  WebhookMappingTemplateCreate,
  WebhookMappingTemplatePreview,
  WebhookMappingTemplateUpdate,
} from "../../api/webhookMappingTemplate";
import { MappingComparison } from "./MappingComparison";
import { MappingPreviewResult } from "./MappingPreviewResult";
import { MappingRequestPanel } from "./MappingRequestPanel";
import {
  formatMappingSample,
  getDefaultMappingSample,
} from "./mappingTemplateUtils";

const statusOptions = [
  { value: "firing", label: "firing" },
  { value: "resolved", label: "resolved" },
];
const severityOptions = [
  { value: "P0", label: "P0" },
  { value: "P1", label: "P1" },
  { value: "P2", label: "P2" },
];
const toEntries = (values) =>
  Object.entries(values || {}).map(([key, value]) => ({ key, value }));

const toMap = (entries) =>
  (entries || []).reduce((result, item) => {
    if (item.key?.trim()) {
      result[item.key.trim()] = item.value ?? "";
    }
    return result;
  }, {});

const KeyValueEditor = ({
  value = [],
  onChange,
  targetOptions,
  sourcePlaceholder = "来源值",
  targetPlaceholder = "目标值",
}) => {
  const update = (index, field, fieldValue) => {
    const next = value.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [field]: fieldValue } : item,
    );
    onChange(next);
  };

  return (
    <Space direction="vertical" style={{ width: "100%" }}>
      {value.map((item, index) => (
        <Space key={index} style={{ display: "flex" }} wrap>
          <Input
            value={item.key}
            placeholder={sourcePlaceholder}
            onChange={(event) => update(index, "key", event.target.value)}
            style={{ width: 230 }}
          />
          <span>→</span>
          {targetOptions ? (
            <Select
              value={item.value || undefined}
              placeholder={targetPlaceholder}
              options={targetOptions}
              onChange={(selected) => update(index, "value", selected)}
              style={{ width: 180 }}
            />
          ) : (
            <Input
              value={item.value}
              placeholder={targetPlaceholder}
              onChange={(event) => update(index, "value", event.target.value)}
              style={{ width: 260 }}
            />
          )}
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() =>
              onChange(value.filter((_, itemIndex) => itemIndex !== index))
            }
          />
        </Space>
      ))}
      <Button
        type="dashed"
        icon={<PlusOutlined />}
        onClick={() => onChange([...value, { key: "", value: "" }])}
      >
        添加映射
      </Button>
    </Space>
  );
};

const defaultValues = {
  name: "",
  description: "",
  sourceType: "custom",
  alertListPath: "payload.items",
  requiredValues: [],
  fieldName: "meta.rule",
  fieldStatus: "meta.state",
  fieldFingerprint: "",
  fingerprintFieldsText: "meta.cluster\nmeta.service\nmeta.rule",
  fieldSeverity: "meta.level",
  fieldLabels: "meta.tags",
  fieldAnnotations: "meta.notes",
  fieldStartsAt: "meta.activeSince",
  fieldEndsAt: "meta.finishedAt",
  statusMapping: toEntries({ open: "firing", closed: "resolved" }),
  severityMapping: toEntries({ urgent: "P0", normal: "P1", low: "P2" }),
  timeFormats: ["unix"],
  nameFallback: "",
  labelMappings: toEntries({ cluster: "meta.cluster" }),
  annotationMappings: toEntries({ runbook: "links.runbook" }),
  previewSeverity: "P2",
};

const valuesFromTemplate = (template) => {
  if (!template) {
    return defaultValues;
  }
  const config = template.config || {};
  const fields = config.fieldMappings || {};
  return {
    ...defaultValues,
    name: template.name,
    description: template.description,
    sourceType: template.sourceType,
    alertListPath: config.alertListPath || "",
    requiredValues: toEntries(config.requiredValues),
    fieldName: fields.name || "",
    fieldStatus: fields.status || "",
    fieldFingerprint: fields.fingerprint || "",
    fingerprintFieldsText: (config.fingerprintFields || []).join("\n"),
    fieldSeverity: fields.severity || "",
    fieldLabels: fields.labels || "",
    fieldAnnotations: fields.annotations || "",
    fieldStartsAt: fields.startsAt || "",
    fieldEndsAt: fields.endsAt || "",
    statusMapping: toEntries(config.statusMapping),
    severityMapping: toEntries(config.severityMapping),
    timeFormats: config.timeFormats || [],
    nameFallback: config.nameFallback || "",
    labelMappings: toEntries(config.labelMappings),
    annotationMappings: toEntries(config.annotationMappings),
  };
};

const buildConfig = (values) => ({
  alertListPath: values.alertListPath || "",
  requiredValues: toMap(values.requiredValues),
  fieldMappings: {
    name: values.fieldName || "",
    status: values.fieldStatus || "",
    fingerprint: values.fieldFingerprint || "",
    severity: values.fieldSeverity || "",
    labels: values.fieldLabels || "",
    annotations: values.fieldAnnotations || "",
    startsAt: values.fieldStartsAt || "",
    endsAt: values.fieldEndsAt || "",
  },
  fingerprintFields: (values.fingerprintFieldsText || "")
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean),
  statusMapping: toMap(values.statusMapping),
  severityMapping: toMap(values.severityMapping),
  timeFormats: values.timeFormats || [],
  nameFallback: values.nameFallback || "",
  labelMappings: toMap(values.labelMappings),
  annotationMappings: toMap(values.annotationMappings),
});

export const MappingTemplateEditor = ({
  visible,
  editing,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const watchedValues = Form.useWatch([], form);
  const [sampleText, setSampleText] = useState("");
  const [previewResult, setPreviewResult] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const previewRequestId = useRef(0);
  const previewHandler = useRef(null);

  const parsedSample = useMemo(() => {
    try {
      return JSON.parse(sampleText);
    } catch (error) {
      return null;
    }
  }, [sampleText]);
  const currentConfig = useMemo(
    () => buildConfig(watchedValues || defaultValues),
    [watchedValues],
  );

  useEffect(() => {
    previewRequestId.current += 1;
    if (!visible) {
      form.resetFields();
      setPreviewResult(null);
      setPreviewing(false);
      return;
    }
    form.setFieldsValue(valuesFromTemplate(editing));
    setSampleText(
      formatMappingSample(
        getDefaultMappingSample(editing?.id, editing?.sourceType),
      ),
    );
    setPreviewResult(null);
  }, [visible, editing, form]);

  const validatedConfig = async (validateMetadata = false) => {
    if (validateMetadata) {
      await form.validateFields();
    }
    const values = form.getFieldsValue(true);
    if (!values.fieldName && values.nameFallback !== "webhook") {
      throw new Error("请配置告警名称路径，或选择 Webhook 名称回退");
    }
    if (!values.fieldStatus) {
      throw new Error("请配置告警状态路径");
    }
    if (!values.fieldFingerprint && !values.fingerprintFieldsText?.trim()) {
      throw new Error("请配置 fingerprint 路径或稳定字段组合");
    }
    if (values.fieldFingerprint && values.fingerprintFieldsText?.trim()) {
      throw new Error("fingerprint 路径和稳定字段组合不能同时配置");
    }
    if (!values.timeFormats?.length) {
      throw new Error("请至少选择一种时间格式");
    }
    if (
      values.timeFormats.includes("unix") &&
      values.timeFormats.includes("unixMilli")
    ) {
      throw new Error("Unix 秒和 Unix 毫秒不能同时配置");
    }
    return { values, config: buildConfig(values) };
  };

  const executePreview = async (silent = false) => {
    let validated;
    let sample;
    try {
      validated = await validatedConfig();
      sample = JSON.parse(sampleText);
    } catch (error) {
      setPreviewResult(null);
      if (!silent) {
        message.error(error.message || "请检查映射配置和 JSON 样例");
      }
      return;
    }

    const requestId = ++previewRequestId.current;
    setPreviewing(true);
    try {
      const res = await WebhookMappingTemplatePreview(
        {
          config: validated.config,
          sample,
          defaultSeverity: validated.values.previewSeverity,
        },
        silent,
      );
      if (requestId !== previewRequestId.current) {
        return;
      }
      setPreviewResult(res?.code === 200 ? res.data : null);
    } finally {
      if (requestId === previewRequestId.current) {
        setPreviewing(false);
      }
    }
  };
  previewHandler.current = executePreview;

  useEffect(() => {
    if (!visible || !watchedValues) {
      return;
    }
    const timer = window.setTimeout(() => {
      previewHandler.current?.(true);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [visible, watchedValues, sampleText]);

  const handleSubmit = async () => {
    let validated;
    try {
      validated = await validatedConfig(true);
    } catch (error) {
      message.error(error.message || "请检查映射配置");
      return;
    }
    setSubmitting(true);
    try {
      const params = {
        name: validated.values.name,
        description: validated.values.description,
        sourceType: validated.values.sourceType,
        config: validated.config,
      };
      const res = editing
        ? await WebhookMappingTemplateUpdate({ ...params, id: editing.id })
        : await WebhookMappingTemplateCreate(params);
      if (res?.code === 200) {
        onSuccess(res.data);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      title={editing ? "编辑自定义映射模板" : "新建自定义映射模板"}
      open={visible}
      onClose={onClose}
      width="84vw"
      destroyOnClose
      footer={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <Typography.Text type="secondary">
            修改样例或映射规则后自动预览；预览不会生成事件或发送通知。
          </Typography.Text>
          <Space>
            <Button onClick={onClose}>取消</Button>
            <Button loading={previewing} onClick={() => executePreview(false)}>
              刷新转换结果
            </Button>
            <Button
              type="primary"
              style={{ backgroundColor: "#000000" }}
              loading={submitting}
              onClick={handleSubmit}
            >
              保存模板
            </Button>
          </Space>
        </div>
      }
    >
      <Form form={form} layout="vertical" initialValues={defaultValues}>
        <Card size="small" title="模板信息" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item
                name="name"
                label="模板名称"
                rules={[
                  { required: true, message: "请输入模板名称" },
                  { max: 128 },
                ]}
              >
                <Input maxLength={128} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="sourceType"
                label="来源展示类型"
                rules={[
                  { required: true, message: "请输入来源类型" },
                  {
                    pattern: /^[a-zA-Z0-9_-]+$/,
                    message: "仅支持字母、数字、下划线和连字符",
                  },
                  { max: 32 },
                ]}
              >
                <Input placeholder="custom" maxLength={32} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="previewSeverity" label="预览缺省等级">
                <Select options={severityOptions} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="description"
            label="模板描述"
            rules={[{ max: 512 }]}
            style={{ marginBottom: 0 }}
          >
            <Input.TextArea rows={2} maxLength={512} />
          </Form.Item>
        </Card>

        <Row gutter={16} align="top">
          <Col xs={24} xl={9}>
            <MappingRequestPanel
              sampleText={sampleText}
              onSampleChange={setSampleText}
              onReset={() =>
                setSampleText(
                  formatMappingSample(
                    getDefaultMappingSample(editing?.id, editing?.sourceType),
                  ),
                )
              }
            />
          </Col>
          <Col xs={24} xl={15}>
            <Card
              size="small"
              title="2. 配置映射规则"
              style={{ transform: "none" }}
            >
              <Typography.Paragraph type="secondary">
                按左侧 JSON 样例填写字段路径，下方会展示每条告警的实际映射结果。
              </Typography.Paragraph>
              <Collapse
                defaultActiveKey={["fields", "values"]}
                items={[
                  {
                    key: "fields",
                    forceRender: true,
                    label: "字段路径",
                    children: (
                      <Row gutter={16}>
                        <Col span={24}>
                          <Form.Item
                            name="alertListPath"
                            label="告警列表路径"
                            tooltip="留空表示根对象就是一条告警；批量告警填写数组所在路径"
                          >
                            <Input placeholder="例如：alerts 或 payload.items" />
                          </Form.Item>
                        </Col>
                        {[
                          ["fieldName", "告警名称", "labels.alertname"],
                          ["fieldStatus", "状态（必填）", "status"],
                          ["fieldFingerprint", "直接指纹", "fingerprint"],
                          ["fieldSeverity", "告警等级", "labels.severity"],
                          ["fieldLabels", "Labels 对象", "labels"],
                          [
                            "fieldAnnotations",
                            "Annotations 对象",
                            "annotations",
                          ],
                          ["fieldStartsAt", "开始时间", "startsAt"],
                          ["fieldEndsAt", "恢复时间", "endsAt"],
                        ].map(([name, label, placeholder]) => (
                          <Col xs={24} md={12} key={name}>
                            <Form.Item name={name} label={label}>
                              <Input placeholder={placeholder} />
                            </Form.Item>
                          </Col>
                        ))}
                        <Col xs={24} md={12}>
                          <Form.Item
                            name="nameFallback"
                            label="名称缺失时回退"
                            tooltip="Grafana 内置模板使用 Webhook 名称回退"
                          >
                            <Select
                              options={[
                                { value: "", label: "不回退，名称必填" },
                                {
                                  value: "webhook",
                                  label: "使用 Webhook 名称",
                                },
                              ]}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={24}>
                          <Form.Item
                            name="fingerprintFieldsText"
                            label="稳定字段组合指纹"
                            tooltip="与直接指纹二选一；每行一个路径，不得使用状态、时间或动态 values"
                          >
                            <Input.TextArea
                              rows={3}
                              placeholder="labels.cluster&#10;labels.service&#10;labels.alertname"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    ),
                  },
                  {
                    key: "values",
                    forceRender: true,
                    label: "状态、等级和时间",
                    children: (
                      <>
                        <Form.Item
                          name="statusMapping"
                          label="状态映射"
                          required
                        >
                          <KeyValueEditor
                            targetOptions={statusOptions}
                            targetPlaceholder="目标状态"
                          />
                        </Form.Item>
                        <Form.Item name="severityMapping" label="等级映射">
                          <KeyValueEditor
                            targetOptions={severityOptions}
                            targetPlaceholder="目标等级"
                          />
                        </Form.Item>
                        <Form.Item
                          name="timeFormats"
                          label="时间格式"
                          rules={[
                            { required: true, message: "请选择时间格式" },
                            {
                              validator: (_, value) =>
                                value?.includes("unix") &&
                                value?.includes("unixMilli")
                                  ? Promise.reject(
                                      new Error(
                                        "Unix 秒和 Unix 毫秒不能同时配置",
                                      ),
                                    )
                                  : Promise.resolve(),
                            },
                          ]}
                        >
                          <Checkbox.Group
                            options={[
                              { value: "rfc3339", label: "RFC3339" },
                              { value: "unix", label: "Unix 秒" },
                              { value: "unixMilli", label: "Unix 毫秒" },
                            ]}
                          />
                        </Form.Item>
                      </>
                    ),
                  },
                  {
                    key: "advanced",
                    forceRender: true,
                    label: "固定字段与额外 Labels / Annotations",
                    children: (
                      <>
                        <Form.Item
                          name="requiredValues"
                          label="根对象固定字段"
                          tooltip="例如 Generic v1 使用 version → v1"
                        >
                          <KeyValueEditor
                            sourcePlaceholder="字段路径"
                            targetPlaceholder="固定值"
                          />
                        </Form.Item>
                        <Form.Item name="labelMappings" label="额外 Labels">
                          <KeyValueEditor
                            sourcePlaceholder="目标 label 名"
                            targetPlaceholder="来源字段路径"
                          />
                        </Form.Item>
                        <Form.Item
                          name="annotationMappings"
                          label="额外 Annotations"
                        >
                          <KeyValueEditor
                            sourcePlaceholder="目标 annotation 名"
                            targetPlaceholder="来源字段路径"
                          />
                        </Form.Item>
                      </>
                    ),
                  },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </Form>
      <Space
        direction="vertical"
        size={16}
        style={{ width: "100%", marginTop: 16 }}
      >
        <MappingComparison
          config={currentConfig}
          sample={parsedSample}
          result={previewResult}
        />
        <MappingPreviewResult result={previewResult} />
      </Space>
    </Drawer>
  );
};
