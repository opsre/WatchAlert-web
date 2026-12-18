import { useState } from "react";
import { Button, Modal, Space, Table, Tag, Tooltip } from "antd";
import {
  CopyOutlined,
  DeleteOutlined,
  EditOutlined,
  ExperimentOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  WebhookMappingTemplateCopy,
  WebhookMappingTemplateDelete,
} from "../../api/webhookMappingTemplate";
import { MappingPreviewModal } from "./MappingPreviewModal";
import { MappingTemplateEditor } from "./MappingTemplateEditor";

export const MappingTemplateManager = ({
  visible,
  templates,
  onReload,
  onClose,
}) => {
  const [editorVisible, setEditorVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);

  const handleCopy = async (record) => {
    const res = await WebhookMappingTemplateCopy({
      sourceTemplateId: record.id,
    });
    if (res?.code === 200) {
      await onReload();
      setEditing(res.data);
      setEditorVisible(true);
    }
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: "确认删除自定义映射模板？",
      content: `模板「${record.name}」删除后不可恢复。仍被 Webhook 引用的模板不能删除。`,
      okText: "删除",
      okType: "danger",
      cancelText: "取消",
      onOk: async () => {
        const res = await WebhookMappingTemplateDelete({ id: record.id });
        if (res?.code === 200) {
          onReload();
        }
      },
    });
  };

  return (
    <>
      <Modal
        title="映射模板管理"
        open={visible}
        onCancel={onClose}
        width={1150}
        footer={
          <Space style={{ display: "flex", justifyContent: "space-between" }}>
            <Button
              type="primary"
              style={{ backgroundColor: "#000000" }}
              icon={<PlusOutlined />}
              onClick={() => {
                setEditing(null);
                setEditorVisible(true);
              }}
            >
              新建自定义模板
            </Button>
            <Button onClick={onClose}>关闭</Button>
          </Space>
        }
      >
        <Table
          rowKey="id"
          dataSource={templates}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          scroll={{ x: 900 }}
          columns={[
            {
              title: "模板名称",
              dataIndex: "name",
              width: 240,
              render: (name, record) => (
                <div>
                  <div style={{ fontWeight: 600 }}>{name}</div>
                  <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                    {record.id}
                  </div>
                </div>
              ),
            },
            {
              title: "类型",
              dataIndex: "builtIn",
              width: 100,
              render: (builtIn) => (
                <Tag color={builtIn ? "blue" : "purple"}>
                  {builtIn ? "系统内置" : "自定义"}
                </Tag>
              ),
            },
            { title: "来源标识", dataIndex: "sourceType", width: 110 },
            {
              title: "引用数",
              dataIndex: "referenceCount",
              width: 90,
              render: (count) => `${count || 0} 个 Webhook`,
            },
            {
              title: "描述",
              dataIndex: "description",
              ellipsis: true,
              render: (description) => description || "-",
            },
            {
              title: "操作",
              key: "actions",
              fixed: "right",
              width: 210,
              render: (_, record) => (
                <Space size={2}>
                  <Tooltip title="使用 JSON 样例预览">
                    <Button
                      type="text"
                      icon={<ExperimentOutlined />}
                      onClick={() => setPreviewTemplate(record)}
                    />
                  </Tooltip>
                  {!record.builtIn && (
                    <Tooltip title="编辑">
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => {
                          setEditing(record);
                          setEditorVisible(true);
                        }}
                      />
                    </Tooltip>
                  )}
                  <Tooltip title="复制为当前租户自定义模板">
                    <Button
                      type="text"
                      icon={<CopyOutlined />}
                      onClick={() => handleCopy(record)}
                    />
                  </Tooltip>
                  {!record.builtIn && (
                    <Tooltip
                      title={
                        record.referenceCount > 0
                          ? "仍被 Webhook 引用，不能删除"
                          : "删除"
                      }
                    >
                      <Button
                        type="text"
                        danger
                        disabled={record.referenceCount > 0}
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(record)}
                      />
                    </Tooltip>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </Modal>
      <MappingTemplateEditor
        visible={editorVisible}
        editing={editing}
        onClose={() => {
          setEditorVisible(false);
          setEditing(null);
        }}
        onSuccess={async () => {
          setEditorVisible(false);
          setEditing(null);
          await onReload();
        }}
      />
      <MappingPreviewModal
        visible={Boolean(previewTemplate)}
        template={previewTemplate}
        defaultSeverity="P2"
        onClose={() => setPreviewTemplate(null)}
      />
    </>
  );
};
