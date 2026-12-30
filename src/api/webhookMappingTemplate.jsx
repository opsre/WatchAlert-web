import http from "../utils/http";
import { message } from "antd";
import { HandleApiError } from "../utils/lib";

async function WebhookMappingTemplateList(params) {
  try {
    return await http("get", "/api/w8t/webhookMappingTemplate/list", params);
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookMappingTemplateCreate(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookMappingTemplate/create",
      params,
    );
    message.success("映射模板创建成功");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookMappingTemplateUpdate(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookMappingTemplate/update",
      params,
    );
    message.success("映射模板更新成功");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookMappingTemplateDelete(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookMappingTemplate/delete",
      params,
    );
    message.success("映射模板已删除");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookMappingTemplateCopy(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookMappingTemplate/copy",
      params,
    );
    message.success("映射模板已复制");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookMappingTemplateSamples(params) {
  try {
    return await http("get", "/api/w8t/webhookMappingTemplate/samples", params);
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookMappingTemplatePreview(params, silent = false) {
  try {
    return await http(
      "post",
      "/api/w8t/webhookMappingTemplate/preview",
      params,
    );
  } catch (error) {
    if (!silent) {
      HandleApiError(error);
    }
    return error;
  }
}

export {
  WebhookMappingTemplateList,
  WebhookMappingTemplateCreate,
  WebhookMappingTemplateUpdate,
  WebhookMappingTemplateDelete,
  WebhookMappingTemplateCopy,
  WebhookMappingTemplateSamples,
  WebhookMappingTemplatePreview,
};
