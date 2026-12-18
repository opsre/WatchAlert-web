import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Dropdown,
  Input,
  Modal,
  Space,
  Table,
  Tag,
  Tooltip,
} from "antd";
import {
  ApiOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  ExperimentOutlined,
  KeyOutlined,
  MoreOutlined,
  PlusOutlined,
  StopOutlined,
} from "@ant-design/icons";
import {
  WebhookIntegrationChangeStatus,
  WebhookIntegrationDelete,
  WebhookIntegrationList,
  WebhookIntegrationRotateToken,
} from "../../api/webhookIntegration";
import { WebhookMappingTemplateList } from "../../api/webhookMappingTemplate";
import { IntegrationFormModal } from "./IntegrationFormModal";
import { MappingTemplateManager } from "./MappingTemplateManager";
import { SampleCollectionModal } from "./SampleCollectionModal";
import { TokenModal } from "./TokenModal";

const severityColors = { P0: "red", P1: "orange", P2: "green" };

export const WebhookIntegrations = ({ faultCenterId }) => {
  const [list, setList] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [templateManagerVisible, setTemplateManagerVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [tokenInfo, setTokenInfo] = useState(null);
  const [sampleIntegration, setSampleIntegration] = useState(null);

  const handleList = useCallback(
    async (query = "") => {
      setLoading(true);
      try {
        const params = { faultCenterId };
        if (query) {
          params.query = query;
        }
        const res = await WebhookIntegrationList(params);
        setList(res?.data || []);
      } finally {
        setLoading(false);
      }
    },
    [faultCenterId],
  );

  const handleTemplates = useCallback(async () => {
    const res = await WebhookMappingTemplateList();
    setTemplates(res?.data || []);
  }, []);

  useEffect(() => {
    handleList();
    handleTemplates();
  }, [handleList, handleTemplates]);

  const templateName = (id) => {
    const template = templates.find((item) => item.id === id);
    return template ? template.name : id;
  };

  const withTemplateSource = (data) => ({
    ...data,
    sourceType: templates.find((item) => item.id === data.mappingTemplateId)
      ?.sourceType,
  });

  const handleFormSuccess = (data, editingRecord) => {
    setFormVisible(false);
    setEditing(null);
    handleList();
    handleTemplates();
    if (!editingRecord && data?.token) {
      setTokenInfo(withTemplateSource(data));
    }
  };

  const handleChangeStatus = async (record) => {
    const res = await WebhookIntegrationChangeStatus({
      id: record.id,
      enabled: !record.enabled,
    });
    if (res?.code === 200) {
      handleList();
    }
  };

  const handleRotateToken = (record) => {
    Modal.confirm({
      title: "确认轮换 Token？",
      content: `Webhook「${record.name}」的旧 Token 将立即失效，外部系统需要更新凭证。`,
      okText: "确认轮换",
      cancelText: "取消",
      onOk: async () => {
        const res = await WebhookIntegrationRotateToken({ id: record.id });
        if (res?.code === 200 && res?.data?.token) {
          setTokenInfo(withTemplateSource(res.data));
        }
      },
    });
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: "确认删除 Webhook？",
      content: `Webhook「${record.name}」删除后将无法上报。已有活动事件不会被自动清理。`,
      okText: "删除",
      okType: "danger",
      cancelText: "取消",
      onOk: async () => {
        const res = await WebhookIntegrationDelete({ id: record.id });
        if (res?.code === 200) {
          handleList();
          handleTemplates();
        }
      },
    });
  };

  const actionItems = (record) => [
    {
      key: "edit",
      icon: <EditOutlined />,
      label: "编辑",
      onClick: () => {
        setEditing(record);
        setFormVisible(true);
      },
    },
    {
      key: "rotate",
      icon: <KeyOutlined />,
      label: "轮换 Token",
      onClick: () => handleRotateToken(record),
    },
    {
      key: "sample",
      icon: <ExperimentOutlined />,
      label: "在线样例",
      onClick: () => setSampleIntegration(record),
    },
    {
      key: "status",
      icon: record.enabled ? <StopOutlined /> : <CheckCircleOutlined />,
      label: record.enabled ? "禁用" : "启用",
      onClick: () => handleChangeStatus(record),
    },
    { type: "divider" },
    {
      key: "delete",
      icon: <DeleteOutlined />,
      label: "删除",
      danger: true,
      onClick: () => handleDelete(record),
    },
  ];

  const columns = [
    {
      title: "Webhook 名称",
      dataIndex: "name",
      key: "name",
      width: 230,
      render: (name, record) => (
        <div>
          <div style={{ fontWeight: 600 }}>{name}</div>
          <Tooltip title={record.id}>
            <span style={{ color: "#8c8c8c", fontSize: 12 }}>{record.id}</span>
          </Tooltip>
        </div>
      ),
    },
    {
      title: "映射模板",
      dataIndex: "mappingTemplateId",
      key: "mappingTemplateId",
      width: 230,
      render: (id) => (
        <Space size={4}>
          <ApiOutlined />
          <span>{templateName(id)}</span>
        </Space>
      ),
    },
    {
      title: "默认等级",
      dataIndex: "defaultSeverity",
      key: "defaultSeverity",
      width: 100,
      render: (severity) => (
        <Tag color={severityColors[severity]}>{severity}</Tag>
      ),
    },
    {
      title: "状态",
      dataIndex: "enabled",
      key: "enabled",
      width: 90,
      render: (enabled) => (
        <Tag color={enabled ? "success" : "default"}>
          {enabled ? "已启用" : "已禁用"}
        </Tag>
      ),
    },
    {
      title: "创建时间",
      dataIndex: "createAt",
      key: "createAt",
      width: 180,
      render: (timestamp) =>
        timestamp ? new Date(timestamp * 1000).toLocaleString() : "-",
    },
    {
      title: "操作",
      key: "action",
      fixed: "right",
      width: 70,
      render: (_, record) => (
        <Dropdown
          menu={{ items: actionItems(record) }}
          trigger={["click"]}
          placement="bottomRight"
        >
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <Input.Search
          allowClear
          placeholder="搜索名称或 Webhook ID"
          onSearch={(value) => handleList(value)}
          style={{ width: 320 }}
        />
        <Space wrap>
          <Button onClick={() => setTemplateManagerVisible(true)}>
            映射模板管理
          </Button>
          <Button onClick={() => handleList()}>刷新</Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            style={{ backgroundColor: "#000" }}
            onClick={() => {
              setEditing(null);
              setFormVisible(true);
            }}
          >
            添加 Webhook
          </Button>
        </Space>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={list}
        scroll={{ x: 1050 }}
        pagination={{
          pageSize: 10,
          showSizeChanger: false,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />

      <IntegrationFormModal
        visible={formVisible}
        editing={editing}
        faultCenterId={faultCenterId}
        templates={templates}
        onManageTemplates={() => setTemplateManagerVisible(true)}
        onClose={() => {
          setFormVisible(false);
          setEditing(null);
        }}
        onSuccess={handleFormSuccess}
      />
      <MappingTemplateManager
        visible={templateManagerVisible}
        templates={templates}
        onReload={handleTemplates}
        onClose={() => setTemplateManagerVisible(false)}
      />
      <SampleCollectionModal
        integration={sampleIntegration}
        templates={templates}
        onClose={() => setSampleIntegration(null)}
      />
      <TokenModal tokenInfo={tokenInfo} onClose={() => setTokenInfo(null)} />
    </>
  );
};
