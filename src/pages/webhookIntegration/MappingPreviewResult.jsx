import { Alert, Table, Tag } from "antd";

export const MappingPreviewResult = ({ result }) => {
  if (!result) {
    return null;
  }

  return (
    <div style={{ marginTop: 16 }}>
      <Alert
        type={result.valid ? "success" : "error"}
        showIcon
        message={result.valid ? "整批样例转换成功" : "样例存在转换错误"}
        description="预览只展示归一化结果，不会写入事件或发送通知。"
        style={{ marginBottom: 12 }}
      />
      <Table
        rowKey="index"
        size="small"
        dataSource={result.alerts || []}
        pagination={false}
        scroll={{ x: 800 }}
        expandable={{
          expandedRowRender: (record) =>
            record.alert ? (
              <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
                {JSON.stringify(record.alert, null, 2)}
              </pre>
            ) : null,
          rowExpandable: (record) => Boolean(record.alert),
        }}
        columns={[
          {
            title: "序号",
            dataIndex: "index",
            width: 70,
            render: (index) => index + 1,
          },
          {
            title: "状态",
            key: "status",
            width: 100,
            render: (_, record) =>
              record.alert ? (
                <Tag color={record.alert.status === "firing" ? "red" : "green"}>
                  {record.alert.status}
                </Tag>
              ) : (
                "-"
              ),
          },
          {
            title: "告警名称",
            key: "name",
            width: 200,
            render: (_, record) => record.alert?.name || "-",
          },
          {
            title: "等级",
            key: "severity",
            width: 80,
            render: (_, record) => record.alert?.severity || "-",
          },
          {
            title: "指纹",
            key: "fingerprint",
            width: 220,
            ellipsis: true,
            render: (_, record) => record.alert?.fingerprint || "-",
          },
          {
            title: "错误",
            dataIndex: "error",
            render: (error) => error || "-",
          },
        ]}
      />
    </div>
  );
};
