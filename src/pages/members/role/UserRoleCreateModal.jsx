import { Modal, Form, Input, Button } from 'antd'
import React, { useEffect, useState } from 'react'
import { createRole, updateRole } from '../../../api/role'
import { getPermissionsList } from '../../../api/permissions'
import PermissionMatrix from './PermissionMatrix'

const UserRoleCreateModal = ({ visible, onClose, selectedRow, type, handleList }) => {
    const [form] = Form.useForm()
    const [permissions, setPermissions] = useState([])
    const [allPermissions, setAllPermissions] = useState([])
    const [submitting, setSubmitting] = useState(false)
    const [spaceValue, setSpaceValue] = useState('')

    useEffect(() => {
        if (visible) {
            if (type === 'update' && selectedRow) {
                form.setFieldsValue({
                    name: selectedRow.name,
                })
                setSpaceValue(selectedRow.name || '')
                setPermissions(selectedRow.permissions || [])
            } else {
                form.resetFields()
                setSpaceValue('')
                setPermissions([])
            }
        }
    }, [visible, selectedRow, type, form])

    useEffect(() => {
        getPermissionsList()
            .then((res) => setAllPermissions(res?.data || []))
            .catch((err) => console.error(err))
    }, [])

    const handleInputChange = (e) => {
        const newValue = e.target.value.replace(/\s/g, '')
        setSpaceValue(newValue)
    }

    const handleKeyPress = (e) => {
        if (e.key === ' ') {
            e.preventDefault()
        }
    }

    const handleFormSubmit = async (values) => {
        setSubmitting(true)
        try {
            if (type === 'create') {
                await createRole({
                    name: values.name,
                    permissions,
                })
            } else {
                await updateRole({
                    id: selectedRow.id,
                    name: values.name,
                    permissions,
                })
            }
            await handleList()
            onClose()
        } catch (error) {
            console.error(error)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <Modal
            open={visible}
            title={type === 'create' ? '创建角色' : '更新角色'}
            onCancel={onClose}
            footer={null}
            width={1080}
            destroyOnClose={false}
        >
            <Form form={form} name="role_form" layout="vertical" onFinish={handleFormSubmit}>
                <Form.Item
                    name="name"
                    label="角色名称"
                    rules={[{ required: true, message: '请输入角色名称' }]}
                >
                    <Input
                        value={spaceValue}
                        placeholder="请输入角色名称（不含空格）"
                        onChange={handleInputChange}
                        onKeyPress={handleKeyPress}
                        disabled={type === 'update'}
                    />
                </Form.Item>

                <Form.Item label="权限配置" style={{ marginBottom: 16 }}>
                    <PermissionMatrix
                        value={permissions}
                        onChange={setPermissions}
                        extraPermissions={allPermissions}
                        maxHeight={380}
                    />
                </Form.Item>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                    <Button onClick={onClose}>取消</Button>
                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={submitting}
                        style={{ backgroundColor: '#000000' }}
                    >
                        提交
                    </Button>
                </div>
            </Form>
        </Modal>
    )
}

export default UserRoleCreateModal
