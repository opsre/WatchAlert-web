import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Drawer,
  Form,
  Input,
  Select,
  Space,
  Switch,
} from "antd";
import { SettingOutlined } from "@ant-design/icons";
import {
  WebhookIntegrationCreate,
  WebhookIntegrationUpdate,
} from "../../api/webhookIntegration";

export const IntegrationFormModal = ({
  visible,
  editing,
  faultCenterId,
  templates,
  onManageTemplates,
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
      mappingTemplateId: editing?.mappingTemplateId || "wmt-builtin-generic-v1",
      defaultSeverity: editing?.defaultSeverity || "P2",
      enabled: editing?.enabled ?? true,
    });
  }, [visible, editing, form]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const params = {
        ...values,
        faultCenterId,
      };
      const res = editing
        ? await WebhookIntegrationUpdate({ ...params, id: editing.id })
        : await WebhookIntegrationCreate(params);
      if (res?.code === 200) {
        onSuccess(res.data, editing);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      title={editing ? "编辑 Webhook" : "添加 Webhook"}
      open={visible}
      onClose={onClose}
      width={500}
      destroyOnClose
      footer={
        <Space style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button onClick={onClose}>取消</Button>
          <Button
            type="primary"
            style={{ backgroundColor: "#000000" }}
            loading={submitting}
            onClick={() => form.submit()}
          >
            {editing ? "保存" : "创建"}
          </Button>
        </Space>
      }
    >
      <Alert
        type="info"
        showIcon
        message="每个 Webhook 使用独立 Token 和一个默认映射模板"
        description="同一模板可以复用到多个 Webhook；更换模板只影响后续上报。"
        style={{ marginBottom: 20 }}
      />
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          name="name"
          label="Webhook 名称"
          rules={[
            { required: true, message: "请输入 Webhook 名称" },
            { max: 128, message: "Webhook 名称不能超过 128 个字符" },
          ]}
        >
          <Input placeholder="例如：Grafana 生产告警" maxLength={128} />
        </Form.Item>
        <Form.Item
          name="mappingTemplateId"
          label="默认映射模板"
          rules={[{ required: true, message: "请选择映射模板" }]}
        >
          <Select
            showSearch
            optionFilterProp="label"
            placeholder="请选择映射模板"
            options={templates.map((item) => ({
              value: item.id,
              label: `${item.name}${item.builtIn ? "（内置）" : "（自定义）"}`,
            }))}
            dropdownRender={(menu) => (
              <>
                {menu}
                <div style={{ padding: 8, borderTop: "1px solid #f0f0f0" }}>
                  <Button
                    type="text"
                    icon={<SettingOutlined />}
                    onClick={onManageTemplates}
                    style={{
                      width: "100%",
                      justifyContent: "flex-start",
                      color: "rgba(0, 0, 0, 0.88)",
                    }}
                  >
                    新建或管理映射模板
                  </Button>
                </div>
              </>
            )}
          />
        </Form.Item>
        <Form.Item
          name="defaultSeverity"
          label="默认告警等级"
          tooltip="仅当来源未提供 severity 时使用"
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
