import React, { useState, useMemo } from 'react'
import { Tooltip, Button, Input, Badge } from 'antd'
import {
    PlusOutlined,
    DeleteOutlined,
    SearchOutlined,
    SafetyOutlined,
} from '@ant-design/icons'

export const RoleSidebar = ({
    roleList = [],
    selectedRoleId,
    onSelectRole,
    onCreateRole,
    onDeleteRole,
}) => {
    const [hoveredId, setHoveredId] = useState(null)
    const [searchValue, setSearchValue] = useState('')

    const filteredRoles = useMemo(() => {
        const keyword = searchValue.trim().toLowerCase()
        if (!keyword) return roleList
        return roleList.filter((role) => (role.name || '').toLowerCase().includes(keyword))
    }, [searchValue, roleList])

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                height: 'calc(100vh - 120px)',
                overflow: 'hidden',
                background: '#fff',
                borderRadius: '10px',
                border: '1px solid #f0f0f0',
                boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            }}
        >
            {/* 头部 */}
            <div
                style={{
                    padding: '10px 12px',
                    flexShrink: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <SafetyOutlined style={{ fontSize: '14px', color: '#595959' }} />
                        <span style={{ fontSize: '13px', fontWeight: 600, color: '#262626' }}>角色</span>
                        <Badge
                            count={filteredRoles.length}
                            style={{
                                backgroundColor: '#f0f0f0',
                                color: '#8c8c8c',
                                fontSize: '11px',
                                boxShadow: 'none',
                            }}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                        <Tooltip title="创建角色">
                            <Button
                                type="text"
                                size="small"
                                icon={<PlusOutlined />}
                                onClick={onCreateRole}
                                style={{ color: '#8c8c8c' }}
                            />
                        </Tooltip>
                    </div>
                </div>
                <Input
                    size="small"
                    placeholder="搜索角色..."
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    allowClear
                    prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                    style={{ borderRadius: '6px' }}
                />
            </div>

            {/* 角色列表 */}
            <div style={{ flex: 1, overflow: 'auto', padding: '0 8px 8px' }}>
                {filteredRoles.map((role) => {
                    const isSelected = String(selectedRoleId) === String(role.id)
                    const isHovered = hoveredId === String(role.id)

                    return (
                        <div key={role.id} style={{ marginBottom: '4px' }}>
                            <div
                                onClick={() => onSelectRole(role.id)}
                                onMouseEnter={() => setHoveredId(String(role.id))}
                                onMouseLeave={() => setHoveredId(null)}
                                style={{
                                    padding: '8px 10px',
                                    borderRadius: '7px',
                                    cursor: 'pointer',
                                    userSelect: 'none',
                                    background: isSelected ? '#f5f0e6' : isHovered ? '#fafafa' : 'transparent',
                                    border: `1px solid ${
                                        isSelected ? 'rgba(167, 135, 83, 0.45)' : isHovered ? '#f0f0f0' : 'transparent'
                                    }`,
                                    boxShadow: isSelected ? '0 1px 4px rgba(167, 135, 83, 0.12)' : 'none',
                                    transition: 'all 0.12s ease',
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <SafetyOutlined
                                        style={{
                                            fontSize: '13px',
                                            color: isSelected ? 'rgb(167, 135, 83)' : '#bfbfbf',
                                            flexShrink: 0,
                                        }}
                                    />

                                    <Tooltip title={role.name} placement="right">
                                        <span
                                            style={{
                                                flex: 1,
                                                fontSize: '12px',
                                                lineHeight: '1.4',
                                                color: isSelected ? 'rgb(120, 95, 50)' : '#262626',
                                                fontWeight: isSelected ? 500 : 400,
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {role.name}
                                        </span>
                                    </Tooltip>

                                    {isHovered && (
                                        <Tooltip title="删除角色">
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<DeleteOutlined style={{ fontSize: '12px' }} />}
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    onDeleteRole(role)
                                                }}
                                                style={{
                                                    padding: '2px',
                                                    height: '20px',
                                                    width: '20px',
                                                    minWidth: '20px',
                                                    color: '#ff4d4f',
                                                }}
                                            />
                                        </Tooltip>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })}

                {filteredRoles.length === 0 && (
                    <div
                        style={{
                            textAlign: 'center',
                            color: '#bfbfbf',
                            padding: '40px 12px',
                            fontSize: '13px',
                        }}
                    >
                        {searchValue ? '未找到匹配的角色' : '暂无角色，点击右上角 + 创建'}
                    </div>
                )}
            </div>
        </div>
    )
}
