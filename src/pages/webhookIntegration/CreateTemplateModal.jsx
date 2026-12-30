import { useState } from "react";
import { Alert, Form, Input, Modal } from "antd";
import { WebhookMappingTemplateCreate } from "../../api/webhookMappingTemplate";

export const CreateTemplateModal = ({ visible, onCancel, onCreated }) => {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const handleOk = async () => {
    let values;
    try {
      values = await form.validateFields();
    } catch (error) {
      return;
    }
    setSubmitting(true);
    try {
      const res = await WebhookMappingTemplateCreate({
        name: values.name,
        description: "",
        sourceType: "custom",
        draft: true,
      });
      if (res?.code === 200) {
        form.resetFields();
        onCreated?.(res.data);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="新增映射模板"
      open={visible}
      onCancel={() => {
        form.resetFields();
        onCancel?.();
      }}
      onOk={handleOk}
      confirmLoading={submitting}
      okText="创建模板"
      okButtonProps={{ style: { backgroundColor: "#000000", borderColor: "#000000" } }}
      cancelText="取消"
      destroyOnClose
    >
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        message="创建后即可获得该模板专属的上报地址"
        description="拿上报地址发送一条告警样例，系统会记录原始报文，再根据样例一键识别字段并配置映射。"
      />
      <Form form={form} layout="vertical" preserve={false}>
        <Form.Item
          name="name"
          label="模板名称"
          rules={[
            { required: true, message: "请输入模板名称" },
            { max: 128 },
          ]}
          style={{ marginBottom: 0 }}
        >
          <Input placeholder="例如：Zabbix Webhook" maxLength={128} />
        </Form.Item>
      </Form>
    </Modal>
  );
};
