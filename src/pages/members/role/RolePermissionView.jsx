import React, { useEffect, useState } from 'react';
import { Button, Space, Input, Tooltip, Tag, message } from 'antd';
import { ArrowLeftOutlined, EditOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import PermissionMatrix from './PermissionMatrix';
import { updateRole } from '../../../api/role';

const RolePermissionView = ({ role, onBack, onUpdated }) => {
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [permissions, setPermissions] = useState(role.permissions || []);

    const [editingName, setEditingName] = useState(false);
    const [nameDraft, setNameDraft] = useState(role.name || '');
    const [nameSaving, setNameSaving] = useState(false);

    useEffect(() => {
        if (!editing) {
            setPermissions(role.permissions || []);
        }
    }, [role, editing]);

    useEffect(() => {
        setNameDraft(role.name || '');
        setEditingName(false);
    }, [role.id, role.name]);

    const handleCancel = () => {
        setPermissions(role.permissions || []);
        setEditing(false);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateRole({
                id: role.id,
                name: role.name,
                permissions,
            });
            setEditing(false);
            if (onUpdated) await onUpdated();
        } catch (error) {
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    const handleSaveName = async () => {
        const nextName = (nameDraft || '').trim();
        if (!nextName) {
            message.warning('角色名称不能为空');
            return;
        }
        if (nextName === role.name) {
            setEditingName(false);
            return;
        }
        setNameSaving(true);
        try {
            await updateRole({
                id: role.id,
                name: nextName,
                permissions: role.permissions || [],
            });
            setEditingName(false);
            if (onUpdated) await onUpdated();
        } catch (error) {
            console.error(error);
        } finally {
            setNameSaving(false);
        }
    };

    return (
            <div
                style={{
                    background: '#fff',
                    borderRadius: 8,
                }}
            >
                {/* 角色名称：支持行内修改 */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <Space size={10} align="center">
                        {editingName ? (
                            <Space size={6} align="center">
                                <Input
                                    size="small"
                                    value={nameDraft}
                                    autoFocus
                                    disabled={nameSaving}
                                    onChange={(e) => setNameDraft(e.target.value.replace(/\s/g, ''))}
                                    onKeyDown={(e) => {
                                        if (e.key === ' ') e.preventDefault();
                                        if (e.key === 'Enter') handleSaveName();
                                        if (e.key === 'Escape') {
                                            setNameDraft(role.name || '');
                                            setEditingName(false);
                                        }
                                    }}
                                    style={{ width: 220, borderRadius: 4 }}
                                />
                                <Tooltip title="保存名称">
                                    <Button
                                        type="primary"
                                        size="small"
                                        icon={<CheckOutlined />}
                                        loading={nameSaving}
                                        onClick={handleSaveName}
                                    />
                                </Tooltip>
                                <Tooltip title="取消">
                                    <Button
                                        size="small"
                                        icon={<CloseOutlined />}
                                        disabled={nameSaving}
                                        onClick={() => {
                                            setNameDraft(role.name || '');
                                            setEditingName(false);
                                        }}
                                    />
                                </Tooltip>
                            </Space>
                        ) : (
                            <Space size={6} align="center">
                                <span style={{ fontSize: 15, fontWeight: 600, color: 'rgba(0, 0, 0, 0.88)' }}>{role.name}</span>
                                <Tooltip title="修改角色名称">
                                    <Button
                                        type="text"
                                        size="small"
                                        icon={<EditOutlined style={{ fontSize: 13, color: '#595959' }} />}
                                        onClick={() => {
                                            setNameDraft(role.name || '');
                                            setEditingName(true);
                                        }}
                                        style={{ padding: '0 4px', height: 22, width: 22, minWidth: 22 }}
                                    />
                                </Tooltip>
                            </Space>
                        )}
                    </Space>
                </div>

                <PermissionMatrix
                    value={permissions}
                    onChange={setPermissions}
                    disabled={!editing}
                    extraPermissions={role.permissions || []}
                    maxHeight={Math.max(window.innerHeight - 380, 300)}
                />

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
                    {editing ? (
                        <Space size={12}>
                            <Button onClick={handleCancel} disabled={saving}>取消</Button>
                            <Button style={{ backgroundColor: '#000' }} type="primary" loading={saving} onClick={handleSave}>
                                保存
                            </Button>
                        </Space>
                    ) : (
                        <Button style={{ backgroundColor: '#000' }} type="primary" onClick={() => setEditing(true)}>
                            编辑
                        </Button>
                    )}
                </div>
            </div>
    );
};

export default RolePermissionView;
