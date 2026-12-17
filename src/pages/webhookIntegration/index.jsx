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
  CheckCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  KeyOutlined,
  MoreOutlined,
  PlusOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { FaultCenterList } from "../../api/faultCenter";
import {
  WebhookIntegrationChangeStatus,
  WebhookIntegrationDelete,
  WebhookIntegrationList,
  WebhookIntegrationRotateToken,
} from "../../api/webhookIntegration";
import { Breadcrumb } from "../../components/Breadcrumb";
import { IntegrationFormModal } from "./IntegrationFormModal";
import { TokenModal } from "./TokenModal";

const severityColors = { P0: "red", P1: "orange", P2: "green" };

export const WebhookIntegrations = () => {
  const { Search } = Input;
  const [list, setList] = useState([]);
  const [faultCenters, setFaultCenters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [tokenInfo, setTokenInfo] = useState(null);

  const handleList = useCallback(async (query = "") => {
    setLoading(true);
    try {
      const res = await WebhookIntegrationList(query ? { query } : {});
      setList(res?.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFaultCenters = useCallback(async () => {
    const res = await FaultCenterList();
    setFaultCenters(res?.data || []);
  }, []);

  useEffect(() => {
    handleList();
    handleFaultCenters();
  }, [handleList, handleFaultCenters]);

  const faultCenterName = (id) =>
    faultCenters.find((item) => item.id === id)?.name || id;

  const handleFormSuccess = (data, editingRecord) => {
    setFormVisible(false);
    setEditing(null);
    handleList();
    if (!editingRecord && data?.token) {
      setTokenInfo(data);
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
      content: `接入「${record.name}」的旧 Token 将立即失效，外部系统需要更新凭证。`,
      okText: "确认轮换",
      cancelText: "取消",
      onOk: async () => {
        const res = await WebhookIntegrationRotateToken({ id: record.id });
        if (res?.code === 200 && res?.data?.token) {
          setTokenInfo(res.data);
        }
      },
    });
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: "确认删除告警接入？",
      content: `接入「${record.name}」删除后将无法上报。已有活动事件不会被自动清理。`,
      okText: "删除",
      okType: "danger",
      cancelText: "取消",
      onOk: async () => {
        const res = await WebhookIntegrationDelete({ id: record.id });
        if (res?.code === 200) {
          handleList();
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
      title: "接入名称",
      dataIndex: "name",
      key: "name",
      width: 240,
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
      title: "来源",
      dataIndex: "source",
      key: "source",
      width: 110,
      render: (source) => <Tag color="blue">{source}</Tag>,
    },
    {
      title: "目标故障中心",
      dataIndex: "faultCenterId",
      key: "faultCenterId",
      width: 220,
      render: (id) => faultCenterName(id),
    },
    {
      title: "默认等级",
      dataIndex: "defaultSeverity",
      key: "defaultSeverity",
      width: 110,
      render: (severity) => (
        <Tag color={severityColors[severity]}>{severity}</Tag>
      ),
    },
    {
      title: "状态",
      dataIndex: "enabled",
      key: "enabled",
      width: 100,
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
      <Breadcrumb items={["告警接入"]} />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Search
          allowClear
          placeholder="搜索名称或接入 ID"
          onSearch={(value) => handleList(value)}
          style={{ width: 320 }}
        />
        <Space>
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
            创建告警接入
          </Button>
        </Space>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={list}
        scroll={{ x: 1200 }}
        pagination={{
          pageSize: 10,
          showSizeChanger: false,
          showTotal: (total) => `共 ${total} 条`,
        }}
      />

      <IntegrationFormModal
        visible={formVisible}
        editing={editing}
        faultCenters={faultCenters}
        onClose={() => {
          setFormVisible(false);
          setEditing(null);
        }}
        onSuccess={handleFormSuccess}
      />
      <TokenModal tokenInfo={tokenInfo} onClose={() => setTokenInfo(null)} />
    </>
  );
};
