"use client"

import { useCallback, useEffect, useState } from "react"
import { Spin } from "antd"
import { WebhookMappingTemplateList } from "../../api/webhookMappingTemplate"
import { MappingTemplatePanel } from "../webhookIntegration/MappingTemplatePanel"

export const FaultCenterWebhook = ({ id }) => {
  const [loading, setLoading] = useState(true)
  const [templates, setTemplates] = useState([])

  const loadTemplates = useCallback(async () => {
    try {
      const res = await WebhookMappingTemplateList()
      setTemplates(res?.data || [])
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTemplates()
  }, [loadTemplates])

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  return (
    <MappingTemplatePanel
      templates={templates}
      onReload={loadTemplates}
      faultCenterId={id}
    />
  )
}
