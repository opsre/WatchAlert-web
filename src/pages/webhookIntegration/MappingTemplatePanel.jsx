import { useState } from "react";
import { Button, Dropdown, Modal, Table, Typography } from "antd";
import {
  CopyOutlined,
  DeleteOutlined,
  EditOutlined,
  MoreOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  WebhookMappingTemplateCopy,
  WebhookMappingTemplateDelete,
} from "../../api/webhookMappingTemplate";
import { MappingTemplateEditor } from "./MappingTemplateEditor";
import { CreateTemplateModal } from "./CreateTemplateModal";

export const MappingTemplatePanel = ({ templates, onReload, faultCenterId }) => {
  const [editorVisible, setEditorVisible] = useState(false);
  const [createVisible, setCreateVisible] = useState(false);
  const [editing, setEditing] = useState(null);

  const buildIngestUrl = (templateId) => {
    if (!faultCenterId) {
      return "";
    }
    return `/api/w8t/webhook/ingest/${faultCenterId}?t=${encodeURIComponent(templateId)}`;
  };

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
      title: "确认删除映射模板？",
      content: `模板「${record.name}」删除后不可恢复，使用该模板的上报地址也将失效。`,
      okText: "删除",
      okType: "danger",
      cancelText: "取消",
      onOk: async () => {
        const res = await WebhookMappingTemplateDelete({ id: record.id });
        if (res?.code === 200) {
          await onReload();
        }
      },
    });
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <span style={{ color: "#8c8c8c", fontSize: 12 }}/>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateVisible(true)}
          style={{ backgroundColor: "#000000" }}
        >
          新增映射模板
        </Button>
      </div>
      <Table
        rowKey="id"
        dataSource={templates}
        pagination={{ pageSize: 8, showSizeChanger: false }}
        scroll={{ x: 900 }}
        columns={[
          {
            title: "模板名称",
            dataIndex: "name",
            width: 150,
            render: (name, record) => (
              <div>
                <div>{name}</div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  {record.id}
                </div>
              </div>
            ),
          },
          ...(faultCenterId
            ? [
                {
                  title: "上报地址",
                  key: "ingestUrl",
                  width: 280,
                  render: (_, record) => {
                    const url = buildIngestUrl(record.id);
                    return (
                      <Typography.Text
                        style={{ fontSize: 12 }}
                        ellipsis={{ tooltip: url }}
                        copyable={{ text: url }}
                      >
                        {url}
                      </Typography.Text>
                    );
                  },
                },
              ]
            : []),
          {
            title: "操作",
            dataIndex: "operation",
            fixed: "right",
            width: 30,
            render: (_, record) => {
              const items = [
                {
                  key: "edit",
                  icon: <EditOutlined />,
                  label: record.configured ? "编辑" : "配置映射",
                  onClick: () => {
                    setEditing(record);
                    setEditorVisible(true);
                  },
                },
                {
                  key: "clone",
                  icon: <CopyOutlined />,
                  label: "克隆",
                  onClick: () => handleCopy(record),
                },
                {
                  key: "delete",
                  icon: <DeleteOutlined />,
                  label: "删除",
                  danger: true,
                  onClick: () => handleDelete(record),
                },
              ];
              return (
                <Dropdown
                  menu={{ items }}
                  trigger={["click"]}
                  placement="bottomRight"
                >
                  <Button
                    type="text"
                    icon={<MoreOutlined />}
                    style={{ color: "#666" }}
                  />
                </Dropdown>
              );
            },
          },
        ]}
      />
      <CreateTemplateModal
        visible={createVisible}
        onCancel={() => setCreateVisible(false)}
        onCreated={async (created) => {
          setCreateVisible(false);
          await onReload();
          if (created?.id) {
            setEditing(created);
            setEditorVisible(true);
          }
        }}
      />
      <MappingTemplateEditor
        visible={editorVisible}
        editing={editing}
        faultCenterId={faultCenterId}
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
    </>
  );
};
