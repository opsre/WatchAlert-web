import { useEffect, useState } from "react";
import { Drawer, Form, Input, Select, Switch, Button, Space } from "antd";
import {
  WebhookIntegrationCreate,
  WebhookIntegrationUpdate,
} from "../../api/webhookIntegration";

export const IntegrationFormModal = ({
  visible,
  editing,
  faultCenters,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!visible) {
      form.resetFields();
      return;
    }
    form.setFieldsValue({
      name: editing?.name,
      source: editing?.source || "generic",
      faultCenterId: editing?.faultCenterId,
      defaultSeverity: editing?.defaultSeverity || "P2",
      enabled: editing?.enabled ?? true,
    });
  }, [visible, editing, form]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const res = editing
        ? await WebhookIntegrationUpdate({ ...values, id: editing.id })
        : await WebhookIntegrationCreate(values);
      if (res?.code === 200) {
        onSuccess(res.data, editing);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      title={editing ? "编辑告警接入" : "创建告警接入"}
      open={visible}
      onClose={onClose}
      width={480}
      destroyOnClose
      footer={
        <Space style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button onClick={onClose}>取消</Button>
          <Button
            type="primary"
            loading={submitting}
            onClick={() => form.submit()}
          >
            {editing ? "保存" : "创建"}
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          name="name"
          label="接入名称"
          rules={[
            { required: true, message: "请输入接入名称" },
            { max: 128, message: "接入名称不能超过 128 个字符" },
          ]}
        >
          <Input placeholder="例如：业务埋点告警" maxLength={128} />
        </Form.Item>
        <Form.Item name="source" label="来源类型" rules={[{ required: true }]}>
          <Select
            options={[
              { value: "generic", label: "通用主动上报（generic）" },
              { value: "grafana", label: "Grafana 默认 Webhook" },
            ]}
          />
        </Form.Item>
        <Form.Item
          name="faultCenterId"
          label="目标故障中心"
          rules={[{ required: true, message: "请选择目标故障中心" }]}
          tooltip="上报的告警将进入该故障中心的通知和事件处理链路"
        >
          <Select
            showSearch
            optionFilterProp="label"
            placeholder="请选择故障中心"
            options={faultCenters.map((item) => ({
              value: item.id,
              label: item.name,
            }))}
          />
        </Form.Item>
        <Form.Item
          name="defaultSeverity"
          label="默认告警等级"
          rules={[{ required: true }]}
        >
          <Select
            options={[
              { value: "P0", label: "P0（critical）" },
              { value: "P1", label: "P1（warning）" },
              { value: "P2", label: "P2（info）" },
            ]}
          />
        </Form.Item>
        {!editing && (
          <Form.Item
            name="enabled"
            label="创建后立即启用"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        )}
      </Form>
    </Drawer>
  );
};
