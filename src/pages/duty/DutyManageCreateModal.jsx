import { createDutyManager, updateDutyManager } from '../../api/duty'
import { Modal, Form, Input, Button } from 'antd'
import React, { useState, useEffect } from 'react'

export const CreateDutyModal = ({ visible, onClose, handleList, selectedRow, type }) => {
    const [form] = Form.useForm()

    useEffect(() => {
        if (visible) {
            form.setFieldsValue({
                name: type === 'update' && selectedRow ? selectedRow.name : '',
            })
        }
    }, [visible, selectedRow, type, form])

    // 禁止输入空格
    const [spaceValue, setSpaceValue] = useState('')

    const handleInputChange = (e) => {
        // 移除输入值中的空格
        const newValue = e.target.value.replace(/\s/g, '')
        setSpaceValue(newValue)
    }

    const handleKeyPress = (e) => {
        // 阻止空格键的默认行为
        if (e.key === ' ') {
            e.preventDefault()
        }
    }

    const handleCreate = async (data) => {
        try {
            await createDutyManager(data)
            handleList()
        } catch (error) {
            console.error(error)
        }
    }

    const handleUpdate = async (data) => {
        try {
            await updateDutyManager(data)
            handleList()
        } catch (error) {
            console.error(error)
        }
    }

    const handleFormSubmit = async (values) => {
        if (type === 'create') {
            handleCreate({
                name: values.name,
            })
        }
        if (type === 'update') {
            handleUpdate({
                name: values.name,
                tenantId: selectedRow.tenantId,
                id: selectedRow.id,
            })
        }

        // 关闭弹窗
        onClose()
    }

    return (
        <Modal visible={visible} onCancel={onClose} footer={null}>
            <Form form={form} name="form_item_path" layout="vertical" onFinish={handleFormSubmit}>
                <Form.Item name="name" label="名称"
                    rules={[
                        {
                            required: true,
                        },
                    ]}
                >
                    <Input
                        value={spaceValue}
                        onChange={handleInputChange}
                        onKeyPress={handleKeyPress} />
                </Form.Item>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                        type="primary"
                        htmlType="submit"
                        style={{
                            backgroundColor: '#000000'
                        }}
                    >
                        提交
                    </Button>
                </div>
            </Form>
        </Modal>
    )
}
