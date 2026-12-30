import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AutoComplete,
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
  Tag,
  Typography,
} from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import {
  WebhookMappingTemplateCreate,
  WebhookMappingTemplatePreview,
  WebhookMappingTemplateSamples,
  WebhookMappingTemplateUpdate,
} from "../../api/webhookMappingTemplate";
import { MappingComparison } from "./MappingComparison";
import { MappingPreviewResult } from "./MappingPreviewResult";
import { MappingRequestPanel } from "./MappingRequestPanel";
import { MappingFieldPicker } from "./MappingFieldPicker";
import {
  formatMappingSample,
  formatMappingValue,
  getDefaultMappingSample,
  getMappingAlertItems,
  getMappingPathValue,
  inferMappingFromSample,
  listSampleArrayPaths,
  listSampleFields,
} from "./mappingTemplateUtils";

const statusOptions = [
  { value: "alerting", label: "告警中（alerting）" },
  { value: "recovered", label: "已恢复（recovered）" },
];
const severityOptions = [
  { value: "P0", label: "P0" },
  { value: "P1", label: "P1" },
  { value: "P2", label: "P2" },
];
const pathFields = [
  {
    name: "fieldName",
    label: "告警名称",
    placeholder: "例如 labels.alertname",
    tooltip: "未配置时可在高级设置中使用 Webhook 名称回退",
  },
  {
    name: "fieldStatus",
    label: "状态",
    required: true,
    placeholder: "例如 status",
  },
  {
    name: "fieldFingerprint",
    label: "直接指纹",
    placeholder: "例如 fingerprint",
    tooltip: "与高级设置中的「稳定字段组合指纹」二选一",
  },
  {
    name: "fieldSeverity",
    label: "告警等级",
    placeholder: "例如 labels.severity",
  },
  {
    name: "fieldLabels",
    label: "Labels 对象",
    placeholder: "例如 labels",
    tooltip: "指向一个 JSON 对象，对象内的键值会作为告警标签",
  },
  {
    name: "fieldAnnotations",
    label: "Annotations 对象",
    placeholder: "例如 annotations",
    tooltip: "指向一个 JSON 对象，对象内的键值会作为告警注解",
  },
  {
    name: "fieldStartsAt",
    label: "开始时间",
    placeholder: "例如 startsAt",
  },
  {
    name: "fieldEndsAt",
    label: "恢复时间",
    placeholder: "例如 endsAt",
  },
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
    <Space direction="vertical" style={{ width: "100%" }} size={8}>
      {value.map((item, index) => (
        <div
          key={index}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            width: "100%",
          }}
        >
          <Input
            value={item.key}
            placeholder={sourcePlaceholder}
            onChange={(event) => update(index, "key", event.target.value)}
            style={{ flex: "1 1 0", minWidth: 0 }}
          />
          <span style={{ flexShrink: 0 }}>→</span>
          {targetOptions ? (
            <Select
              value={item.value || undefined}
              placeholder={targetPlaceholder}
              options={targetOptions}
              onChange={(selected) => update(index, "value", selected)}
              style={{ flex: "1 1 0", minWidth: 0 }}
            />
          ) : (
            <Input
              value={item.value}
              placeholder={targetPlaceholder}
              onChange={(event) => update(index, "value", event.target.value)}
              style={{ flex: "1 1 0", minWidth: 0 }}
            />
          )}
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            style={{ flexShrink: 0 }}
            onClick={() =>
              onChange(value.filter((_, itemIndex) => itemIndex !== index))
            }
          />
        </div>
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
  statusMapping: toEntries({ firing: "alerting", resolved: "recovered" }),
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
    statusMapping: toEntries(
      Object.fromEntries(
        Object.entries(config.statusMapping || {}).map(([key, target]) => [
          key,
          target === "firing" ? "alerting" : target === "resolved" ? "recovered" : target,
        ]),
      ),
    ),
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
  faultCenterId,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const watchedValues = Form.useWatch([], form);
  const [sampleText, setSampleText] = useState("");
  const [previewResult, setPreviewResult] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [samples, setSamples] = useState([]);
  const [samplesLoading, setSamplesLoading] = useState(false);
  const previewRequestId = useRef(0);
  const previewHandler = useRef(null);
  const appliedSampleIdRef = useRef(null);
  const initialSampleLoadedRef = useRef(false);

  const isDraft = Boolean(editing && !editing.configured);
  const ingestUrl =
    editing?.id && isDraft
      ? `${window.location.origin}/api/w8t/webhook/ingest/${
          faultCenterId || "<故障中心ID>"
        }?t=${encodeURIComponent(editing.id)}`
      : "";

  const loadSamples = useCallback(async () => {
    if (!editing?.id) {
      return;
    }
    setSamplesLoading(true);
    try {
      const res = await WebhookMappingTemplateSamples({
        templateId: editing.id,
        faultCenterId,
      });
      let list = Array.isArray(res?.data) ? res.data : [];
      if (list.length === 0 && faultCenterId) {
        const fallback = await WebhookMappingTemplateSamples({
          templateId: editing.id,
        });
        list = Array.isArray(fallback?.data) ? fallback.data : [];
      }
      setSamples(list);
    } catch (error) {
      console.error(error);
    } finally {
      setSamplesLoading(false);
    }
  }, [editing?.id, faultCenterId]);

  useEffect(() => {
    if (!visible || !editing?.id) {
      setSamples([]);
      return undefined;
    }
    loadSamples();
    if (!isDraft) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      loadSamples();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [visible, isDraft, editing?.id, loadSamples]);

  const applySample = useCallback(
    (payload, auto = false) => {
      if (!payload || typeof payload !== "object") {
        if (!auto) {
          message.error("样例内容不是有效的 JSON 对象");
        }
        return;
      }
      setSampleText(formatMappingSample(payload));
      form.setFieldsValue(inferMappingFromSample(payload));
      if (!auto) {
        message.success("已载入最新上报样例并自动识别字段，请核对后保存模板");
      }
    },
    [form],
  );

  const handleUseSample = (sample) => {
    appliedSampleIdRef.current = sample?.id ?? null;
    applySample(sample?.payload);
  };

  // 首次收到上报样例时自动填入「请求 Body」并识别字段（草稿模板）
  useEffect(() => {
    if (!visible || !isDraft || samples.length === 0) {
      return;
    }
    const latest = samples[0];
    if (appliedSampleIdRef.current === null) {
      appliedSampleIdRef.current = latest.id;
      applySample(latest.payload, true);
      message.success("已收到上报样例，已填入「请求 Body」并自动识别字段");
    }
  }, [visible, isDraft, samples, applySample]);

  // 已配置模板打开时，优先用最近一次上报样例填充「请求 Body」，保留已保存的映射规则
  useEffect(() => {
    if (!visible || isDraft || samples.length === 0 || initialSampleLoadedRef.current) {
      return;
    }
    initialSampleLoadedRef.current = true;
    setSampleText(formatMappingSample(samples[0].payload));
  }, [visible, isDraft, samples]);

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
  const alertListPathValue = watchedValues?.alertListPath || "";
  const alertItems = useMemo(
    () => getMappingAlertItems(parsedSample, alertListPathValue),
    [parsedSample, alertListPathValue],
  );
  const sampleAlert = useMemo(
    () => alertItems.find((item) => item && typeof item === "object") || null,
    [alertItems],
  );
  const fieldOptions = useMemo(
    () => listSampleFields(parsedSample, alertListPathValue),
    [parsedSample, alertListPathValue],
  );
  const arrayPathOptions = useMemo(
    () => listSampleArrayPaths(parsedSample),
    [parsedSample],
  );

  const renderSampleValue = (path) => {
    if (!path) {
      return null;
    }
    const value = getMappingPathValue(sampleAlert, path);
    return (
      <Typography.Text
        type={value === undefined ? "danger" : "secondary"}
        style={{ fontSize: 12 }}
      >
        {value === undefined
          ? "当前样例中未找到该路径"
          : `样例值：${formatMappingValue(value)}`}
      </Typography.Text>
    );
  };

  const handleAutoInfer = () => {
    if (!parsedSample) {
      message.warning("请先确保左侧 JSON 样例格式正确");
      return;
    }
    form.setFieldsValue(inferMappingFromSample(parsedSample));
    message.success("已根据当前样例重新识别字段");
  };

  useEffect(() => {
    previewRequestId.current += 1;
    appliedSampleIdRef.current = null;
    initialSampleLoadedRef.current = false;
    if (!visible) {
      form.resetFields();
      setPreviewResult(null);
      setPreviewing(false);
      return;
    }
    form.setFieldsValue(valuesFromTemplate(editing));
    if (editing && !editing.configured) {
      // 草稿模板等待真实上报样例，不预置默认 JSON
      setSampleText("");
    } else {
      setSampleText(
        formatMappingSample(
          getDefaultMappingSample(editing?.sourceType),
        ),
      );
    }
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
    if (isDraft && samples.length === 0) {
      message.warning("请先通过模板专属上报地址发送一条测试告警，收到上报样例后再保存");
      return;
    }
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
        description: validated.values.description || "",
        sourceType: validated.values.sourceType || "custom",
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
      title={
        editing
          ? isDraft
            ? "配置映射模板"
            : "编辑自定义映射模板"
          : "新建自定义映射模板"
      }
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
          <Space>
            {isDraft && samples.length === 0 ? (
              <Tag color="warning">等待上报样例</Tag>
            ) : previewing ? (
              <Tag color="processing">预览中...</Tag>
            ) : previewResult ? (
              <Tag color={previewResult.valid ? "success" : "error"}>
                {previewResult.valid ? "预览通过" : "存在错误"}
              </Tag>
            ) : (
              <Tag>等待预览</Tag>
            )}
            <Typography.Text type="secondary">
              修改样例或映射规则后自动预览；预览不会生成事件或发送通知。
            </Typography.Text>
          </Space>
          <Space>
            <Button onClick={onClose}>取消</Button>
            <Button loading={previewing} onClick={() => executePreview(false)}>
              刷新转换结果
            </Button>
            <Button
              type="primary"
              style={{ backgroundColor: "#000000" }}
              loading={submitting}
              disabled={isDraft && samples.length === 0}
              onClick={handleSubmit}
            >
              保存模板
            </Button>
          </Space>
        </div>
      }
    >
      <Form form={form} layout="vertical" initialValues={defaultValues}>
        <div style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col xs={24} md={16}>
              <Form.Item
                name="name"
                label="模板名称"
                rules={[
                  { required: true, message: "请输入模板名称" },
                  { max: 128 },
                ]}
                style={{ marginBottom: 0 }}
              >
                <Input maxLength={128} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="previewSeverity"
                label="预览缺省等级"
                style={{ marginBottom: 0 }}
              >
                <Select options={severityOptions} />
              </Form.Item>
            </Col>
          </Row>
        </div>

        <Row gutter={16} align="top">
          <Col xs={24} xl={9}>
            <MappingRequestPanel
              sampleText={sampleText}
              onSampleChange={setSampleText}
              ingestUrl={ingestUrl || undefined}
              draft={isDraft}
              sample={samples[0] || null}
              samplesLoading={samplesLoading}
              onRefreshSamples={loadSamples}
              onUseLatestSample={() => {
                if (!samples[0]) return;
                if (isDraft) {
                  handleUseSample(samples[0]);
                } else {
                  setSampleText(formatMappingSample(samples[0].payload));
                  message.success("已重新载入最新上报样例");
                }
              }}
              onReset={() =>
                setSampleText(
                  formatMappingSample(
                    getDefaultMappingSample(editing?.sourceType),
                  ),
                )
              }
            />
          </Col>
          <Col xs={24} xl={15}>
            <Card
              size="small"
              title="2. 配置字段映射"
              style={{ transform: "none" }}
              extra={
                <Button size="small" onClick={handleAutoInfer}>
                  自动识别字段
                </Button>
              }
            >
              <Typography.Paragraph type="secondary" style={{ fontSize: 12 }}>
                字段输入框支持从左侧样例字段中选择，也可以直接输入 JSON
                路径；修改后下方会实时预览转换结果。
              </Typography.Paragraph>

              <div style={{ marginBottom: 12 }}>
                <Form.Item
                  name="alertListPath"
                  label="告警列表路径"
                  tooltip="留空表示根对象就是一条告警；批量告警填写数组所在路径"
                  style={{ marginBottom: 8 }}
                >
                  <AutoComplete
                    options={arrayPathOptions.map((path) => ({
                      value: path,
                      label: path === "" ? "根对象（单条告警）" : path,
                    }))}
                    placeholder="留空表示根对象；例如 alerts 或 payload.items"
                    allowClear
                    style={{ width: "100%" }}
                    filterOption={(input, option) =>
                      String(option?.value || "")
                        .toLowerCase()
                        .includes(String(input || "").toLowerCase())
                    }
                  />
                </Form.Item>
              </div>

              <div
                style={{
                  borderTop: "1px solid #f0f0f0",
                  paddingTop: 14,
                  marginBottom: 4,
                }}
              >
                <Typography.Text
                  strong
                  style={{ display: "block", marginBottom: 10 }}
                >
                  核心字段
                </Typography.Text>
                <Row gutter={12}>
                  {pathFields.map((field) => (
                    <Col xs={24} md={12} key={field.name}>
                      <Form.Item
                        name={field.name}
                        label={field.label}
                        required={field.required}
                        tooltip={field.tooltip}
                        style={{ marginBottom: 12 }}
                        extra={renderSampleValue(watchedValues?.[field.name])}
                      >
                        <MappingFieldPicker
                          options={fieldOptions}
                          placeholder={field.placeholder}
                        />
                      </Form.Item>
                    </Col>
                  ))}
                </Row>
              </div>

              <div>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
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
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item name="severityMapping" label="等级映射">
                      <KeyValueEditor
                        targetOptions={severityOptions}
                        targetPlaceholder="目标等级"
                      />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item
                  name="timeFormats"
                  label="时间格式"
                  rules={[
                    { required: true, message: "请选择时间格式" },
                    {
                      validator: (_, value) =>
                        value?.includes("unix") && value?.includes("unixMilli")
                          ? Promise.reject(
                              new Error("Unix 秒和 Unix 毫秒不能同时配置"),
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
              </div>

              <Collapse
                items={[
                  {
                    key: "advanced",
                    forceRender: true,
                    label:
                      "高级设置",
                    children: (
                      <Row gutter={16}>
                        <Col xs={24} md={12}>
                          <Form.Item
                            name="nameFallback"
                            label="名称缺失时回退"
                            tooltip="未映射到告警名称时，使用 Webhook 名称回退"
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
                        <Col xs={24} md={12}>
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
                        <Col xs={24} md={12}>
                          <Form.Item name="labelMappings" label="额外 Labels">
                            <KeyValueEditor
                              sourcePlaceholder="目标 label 名"
                              targetPlaceholder="来源字段路径"
                            />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                          <Form.Item
                            name="annotationMappings"
                            label="额外 Annotations"
                          >
                            <KeyValueEditor
                              sourcePlaceholder="目标 annotation 名"
                              targetPlaceholder="来源字段路径"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                    ),
                  },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </Form>
      {!(isDraft && !sampleText) && (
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
      )}
    </Drawer>
  );
};
