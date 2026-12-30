import { Button, Modal, message, Empty } from 'antd';
import React, { useState, useEffect, useMemo } from 'react';
import UserRoleCreateModal from './UserRoleCreateModal';
import RolePermissionView from './RolePermissionView';
import { RoleSidebar } from './sidebar';
import { deleteRole, getRoleList } from '../../../api/role';
import { PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import { Breadcrumb } from "../../../components/Breadcrumb";

export const UserRole = () => {
    const [visible, setVisible] = useState(false);
    const [list, setList] = useState([]);
    const [selectedRoleId, setSelectedRoleId] = useState(null);

    const handleList = async () => {
        const res = await getRoleList();
        setList(res?.data || []);
    };

    useEffect(() => {
        handleList();
    }, []);

    // 默认选中第一个角色；当前角色被删除时自动切到剩余的第一个角色
    useEffect(() => {
        const exists = selectedRoleId && list.some((item) => String(item.id) === String(selectedRoleId));
        if (!exists) {
            setSelectedRoleId(list.length > 0 ? list[0].id : null);
        }
    }, [list, selectedRoleId]);

    const selectedRole = useMemo(() => {
        return list.find((item) => String(item.id) === String(selectedRoleId)) || null;
    }, [selectedRoleId, list]);

    const handleDelete = (record) => {
        Modal.confirm({
            title: '确定要删除此角色吗?',
            content: `角色名称: ${record.name}`,
            okText: '确定',
            cancelText: '取消',
            okType: 'danger',
            onOk: async () => {
                try {
                    await deleteRole({ id: record.id, name: record.name });
                    handleList();
                } catch (error) {
                    message.error('删除角色失败');
                }
            },
        });
    };

    const handleModalClose = () => {
        setVisible(false);
    };

    return (
        <>
            <Breadcrumb items={['人员组织', '角色管理']} />

            <div style={{ display: 'flex' }}>
                <div style={{ width: '210px', flexShrink: 0, paddingRight: '12px' }}>
                    <RoleSidebar
                        roleList={list}
                        selectedRoleId={selectedRoleId}
                        onSelectRole={(id) => setSelectedRoleId(id)}
                        onCreateRole={() => setVisible(true)}
                        onDeleteRole={handleDelete}
                    />
                </div>

                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', marginLeft: '20px' }}>
                    {selectedRole ? (
                        <RolePermissionView
                            key={selectedRole.id}
                            role={selectedRole}
                            onUpdated={handleList}
                        />
                    ) : (
                        <div
                            style={{
                                background: '#fff',
                                borderRadius: '8px',
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: 40,
                            }}
                        >
                            <Empty description={null} image={Empty.PRESENTED_IMAGE_SIMPLE} />
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}>
                                <span style={{ fontSize: 14, color: '#9ca3af' }}>暂无角色，请先创建角色</span>
                                <Button
                                    size="small"
                                    type="primary"
                                    style={{ backgroundColor: '#000' }}
                                    icon={<PlusOutlined />}
                                    onClick={() => setVisible(true)}
                                >
                                    创建角色
                                </Button>
                                <Button size="small" icon={<ReloadOutlined />} onClick={handleList} />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <UserRoleCreateModal visible={visible} onClose={handleModalClose} type="create" handleList={handleList} />
        </>
    );
};
