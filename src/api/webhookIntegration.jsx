import http from "../utils/http";
import { message } from "antd";
import { HandleApiError } from "../utils/lib";

async function WebhookIntegrationList(params) {
  try {
    return await http("get", "/api/w8t/webhookIntegration/list", params);
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookIntegrationGet(params) {
  try {
    return await http("get", "/api/w8t/webhookIntegration/get", params);
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookIntegrationCreate(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookIntegration/create",
      params,
    );
    message.success("告警接入创建成功");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookIntegrationUpdate(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookIntegration/update",
      params,
    );
    message.success("告警接入更新成功");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookIntegrationDelete(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookIntegration/delete",
      params,
    );
    message.success("告警接入已删除");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookIntegrationChangeStatus(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookIntegration/changeStatus",
      params,
    );
    message.success(params.enabled ? "告警接入已启用" : "告警接入已禁用");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookIntegrationRotateToken(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookIntegration/rotateToken",
      params,
    );
    message.success("Token 已轮换");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookIntegrationStartSample(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookIntegration/startSample",
      params,
    );
    message.success("在线样例采集已开启");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookIntegrationStopSample(params) {
  try {
    const res = await http(
      "post",
      "/api/w8t/webhookIntegration/stopSample",
      params,
    );
    message.success("在线样例采集已停止");
    return res;
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

async function WebhookIntegrationGetSample(params) {
  try {
    return await http("get", "/api/w8t/webhookIntegration/getSample", params);
  } catch (error) {
    HandleApiError(error);
    return error;
  }
}

export {
  WebhookIntegrationList,
  WebhookIntegrationGet,
  WebhookIntegrationCreate,
  WebhookIntegrationUpdate,
  WebhookIntegrationDelete,
  WebhookIntegrationChangeStatus,
  WebhookIntegrationRotateToken,
  WebhookIntegrationStartSample,
  WebhookIntegrationStopSample,
  WebhookIntegrationGetSample,
};
