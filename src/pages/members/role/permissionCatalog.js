// 权限目录：按「模块 -> 操作对象 -> 操作权限点」组织
// 每个权限点可对应一个或多个后端 API（后端中间件按 API 路径匹配权限）

const item = (label, ...apis) => ({
    label,
    perms: apis.map(([api, key]) => ({ api, key: key || label })),
});

export const BASE_PERMISSION_MODULES = [
    {
        key: 'alert',
        name: '告警管理',
        rows: [
            {
                name: '告警规则',
                points: [
                    item('查看', ['/api/w8t/rule/ruleList', '查看告警规则列表'], ['/api/w8t/rule/ruleSearch', '预览告警规则详情']),
                    item('创建', ['/api/w8t/rule/ruleCreate', '创建告警规则']),
                    item('编辑', ['/api/w8t/rule/ruleUpdate', '更新告警规则']),
                    item('删除', ['/api/w8t/rule/ruleDelete', '删除告警规则']),
                ],
            },
            {
                name: '告警规则组',
                points: [
                    item('查看', ['/api/w8t/ruleGroup/ruleGroupList', '查看告警规则组列表']),
                    item('创建', ['/api/w8t/ruleGroup/ruleGroupCreate', '创建告警规则组']),
                    item('编辑', ['/api/w8t/ruleGroup/ruleGroupUpdate', '更新告警规则组']),
                    item('删除', ['/api/w8t/ruleGroup/ruleGroupDelete', '删除告警规则组']),
                ],
            },
            {
                name: '静默规则',
                points: [
                    item('查看', ['/api/w8t/silence/silenceList', '查看静默规则列表']),
                    item('创建', ['/api/w8t/silence/silenceCreate', '创建静默规则']),
                    item('编辑', ['/api/w8t/silence/silenceUpdate', '更新静默规则']),
                    item('删除', ['/api/w8t/silence/silenceDelete', '删除静默规则']),
                ],
            },
            {
                name: '记录规则',
                points: [
                    item('查看', ['/api/w8t/recordingRule/recordingRuleList', '查看记录规则列表'], ['/api/w8t/recordingRule/recordingRuleGet', '查看记录规则详情']),
                    item('创建', ['/api/w8t/recordingRule/recordingRuleCreate', '创建记录规则']),
                    item('编辑', ['/api/w8t/recordingRule/recordingRuleUpdate', '更新记录规则']),
                    item('删除', ['/api/w8t/recordingRule/recordingRuleDelete', '删除记录规则']),
                ],
            },
            {
                name: '事件处理',
                points: [
                    item('查看评论', ['/api/w8t/event/listComments', '查看评论列表']),
                    item('添加评论', ['/api/w8t/event/addComment', '添加评论']),
                    item('删除评论', ['/api/w8t/event/deleteComment', '删除评论']),
                    item('处理告警', ['/api/w8t/event/processAlertEvent', '处理/认领告警'], ['/api/w8t/event/process', '处理告警事件']),
                ],
            },
        ],
    },
    {
        key: 'faultCenter',
        name: '故障中心',
        rows: [
            {
                name: '故障中心',
                points: [
                    item('查看', ['/api/w8t/faultCenter/faultCenterList', '查看故障中心列表'], ['/api/w8t/faultCenter/faultCenterSearch', '预览故障中心']),
                    item('创建', ['/api/w8t/faultCenter/faultCenterCreate', '创建故障中心']),
                    item('编辑', ['/api/w8t/faultCenter/faultCenterUpdate', '更新故障中心']),
                    item('修改信息', ['/api/w8t/faultCenter/faultCenterReset', '修改故障中心基本信息']),
                    item('删除', ['/api/w8t/faultCenter/faultCenterDelete', '删除故障中心']),
                ],
            },
        ],
    },
    {
        key: 'webhook',
        name: '告警接入',
        rows: [
            {
                name: 'Webhook 模板',
                points: [
                    item('查看', ['/api/w8t/webhookMappingTemplate/list', '查看 Webhook 映射模板列表'], ['/api/w8t/webhookMappingTemplate/get', '查看 Webhook 映射模板详情'], ['/api/w8t/webhookMappingTemplate/samples', '查看 Webhook 上报样例']),
                    item('创建', ['/api/w8t/webhookMappingTemplate/create', '创建 Webhook 映射模板']),
                    item('编辑', ['/api/w8t/webhookMappingTemplate/update', '更新 Webhook 映射模板']),
                    item('删除', ['/api/w8t/webhookMappingTemplate/delete', '删除 Webhook 映射模板']),
                    item('复制', ['/api/w8t/webhookMappingTemplate/copy', '复制 Webhook 映射模板']),
                    item('预览', ['/api/w8t/webhookMappingTemplate/preview', '预览 Webhook 映射结果']),
                ],
            },
        ],
    },
    {
        key: 'datasource',
        name: '数据源与仪表盘',
        rows: [
            {
                name: '数据源',
                points: [
                    item('查看', ['/api/w8t/datasource/dataSourceList', '查看数据源列表'], ['/api/w8t/datasource/dataSourceGet', '预览数据源详情']),
                    item('创建', ['/api/w8t/datasource/dataSourceCreate', '创建数据源']),
                    item('编辑', ['/api/w8t/datasource/dataSourceUpdate', '更新数据源']),
                    item('删除', ['/api/w8t/datasource/dataSourceDelete', '删除数据源']),
                ],
            },
            {
                name: '仪表盘',
                points: [
                    item('查看', ['/api/w8t/dashboard/listFolder', '查看仪表盘目录列表'], ['/api/w8t/dashboard/getFolder', '预览仪表盘目录详情'], ['/api/w8t/dashboard/listGrafanaDashboards', '查看仪表盘列表']),
                    item('创建', ['/api/w8t/dashboard/createFolder', '创建仪表盘目录']),
                    item('编辑', ['/api/w8t/dashboard/updateFolder', '更新仪表盘目录']),
                    item('删除', ['/api/w8t/dashboard/deleteFolder', '删除仪表盘目录']),
                ],
            },
        ],
    },
    {
        key: 'notice',
        name: '通知管理',
        rows: [
            {
                name: '通知对象',
                points: [
                    item('查看', ['/api/w8t/notice/noticeList', '查看通知对象列表']),
                    item('创建', ['/api/w8t/notice/noticeCreate', '创建通知对象']),
                    item('编辑', ['/api/w8t/notice/noticeUpdate', '更新通知对象']),
                    item('删除', ['/api/w8t/notice/noticeDelete', '删除通知对象']),
                    item('通知记录', ['/api/w8t/notice/noticeRecordList', '查看通知记录列表']),
                ],
            },
            {
                name: '通知模板',
                points: [
                    item('查看', ['/api/w8t/noticeTemplate/noticeTemplateList', '查看通知模版列表'], ['/api/w8t/noticeTemplate/noticeTemplateGet', '预览通知模版']),
                    item('创建', ['/api/w8t/noticeTemplate/noticeTemplateCreate', '创建通知模版']),
                    item('编辑', ['/api/w8t/noticeTemplate/noticeTemplateUpdate', '更新通知模版']),
                    item('删除', ['/api/w8t/noticeTemplate/noticeTemplateDelete', '删除通知模版']),
                ],
            },
            {
                name: '告警订阅',
                points: [
                    item('查看', ['/api/w8t/subscribe/listSubscribe', '查看订阅列表'], ['/api/w8t/subscribe/getSubscribe', '查看订阅详情']),
                    item('创建', ['/api/w8t/subscribe/createSubscribe', '创建订阅']),
                    item('删除', ['/api/w8t/subscribe/deleteSubscribe', '删除订阅']),
                ],
            },
        ],
    },
    {
        key: 'duty',
        name: '值班中心',
        rows: [
            {
                name: '值班表',
                points: [
                    item('查看', ['/api/w8t/dutyManage/dutyManageList', '查看值班管理列表']),
                    item('创建', ['/api/w8t/dutyManage/dutyManageCreate', '创建值班管理']),
                    item('编辑', ['/api/w8t/dutyManage/dutyManageUpdate', '更新值班管理']),
                    item('删除', ['/api/w8t/dutyManage/dutyManageDelete', '删除值班管理']),
                ],
            },
            {
                name: '值班排班',
                points: [
                    item('查看', ['/api/w8t/calendar/calendarSearch', '预览值班表']),
                    item('创建', ['/api/w8t/calendar/calendarCreate', '创建值班表']),
                    item('编辑', ['/api/w8t/calendar/calendarUpdate', '更新值班表']),
                ],
            },
        ],
    },
    {
        key: 'probing',
        name: '服务拨测',
        rows: [
            {
                name: '拨测规则',
                points: [
                    item('查看', ['/api/w8t/probing/listProbing', '查看拨测规则列表'], ['/api/w8t/probing/searchProbing', '预览拨测规则详情'], ['/api/w8t/probing/getProbingHistory', '查看拨测历史']),
                    item('创建', ['/api/w8t/probing/createProbing', '创建拨测规则']),
                    item('编辑', ['/api/w8t/probing/updateProbing', '更新拨测规则']),
                    item('删除', ['/api/w8t/probing/deleteProbing', '删除拨测规则']),
                ],
            },
        ],
    },
    {
        key: 'ruleTmpl',
        name: '规则模板',
        rows: [
            {
                name: '规则模板',
                points: [
                    item('查看', ['/api/w8t/ruleTmpl/ruleTmplList', '查看规则模版列表']),
                    item('创建', ['/api/w8t/ruleTmpl/ruleTmplCreate', '创建规则模版']),
                    item('编辑', ['/api/w8t/ruleTmpl/ruleTmplUpdate', '更新规则模版']),
                    item('删除', ['/api/w8t/ruleTmpl/ruleTmplDelete', '删除规则模版']),
                ],
            },
            {
                name: '规则模板组',
                points: [
                    item('查看', ['/api/w8t/ruleTmplGroup/ruleTmplGroupList', '查看规则模版组列表']),
                    item('创建', ['/api/w8t/ruleTmplGroup/ruleTmplGroupCreate', '创建规则模版组']),
                    item('编辑', ['/api/w8t/ruleTmplGroup/ruleTmplGroupUpdate', '更新规则模版组']),
                    item('删除', ['/api/w8t/ruleTmplGroup/ruleTmplGroupDelete', '删除规则模版组']),
                ],
            },
        ],
    },
    {
        key: 'iam',
        name: '人员与权限',
        rows: [
            {
                name: '用户',
                points: [
                    item('查看', ['/api/w8t/user/userList', '查看用户列表']),
                    item('编辑', ['/api/w8t/user/userUpdate', '编辑用户']),
                    item('修改密码', ['/api/w8t/user/userChangePass', '修改密码']),
                    item('删除', ['/api/w8t/user/userDelete', '删除用户']),
                    item('添加成员', ['/api/w8t/tenant/addUsersToTenant', '添加用户到租户']),
                    item('移除成员', ['/api/w8t/tenant/delUsersOfTenant', '删除租户用户']),
                ],
            },
            {
                name: '角色',
                points: [
                    item('查看', ['/api/w8t/role/roleList', '查看角色列表']),
                    item('创建', ['/api/w8t/role/roleCreate', '创建角色']),
                    item('编辑', ['/api/w8t/role/roleUpdate', '更新角色']),
                    item('删除', ['/api/w8t/role/roleDelete', '删除角色']),
                ],
            },
            {
                name: '租户',
                points: [
                    item('查看', ['/api/w8t/tenant/getTenantList', '查看租户列表'], ['/api/w8t/tenant/getTenant', '查看租户详情'], ['/api/w8t/tenant/getUsersForTenant', '查看租户用户']),
                    item('创建', ['/api/w8t/tenant/createTenant', '创建租户']),
                    item('编辑', ['/api/w8t/tenant/updateTenant', '更新租户信息']),
                    item('删除', ['/api/w8t/tenant/deleteTenant', '删除租户']),
                    item('变更角色', ['/api/w8t/tenant/changeTenantUserRole', '变更成员角色']),
                ],
            },
        ],
    },
    {
        key: 'system',
        name: '系统设置',
        rows: [
            {
                name: '系统参数',
                points: [
                    item('查看', ['/api/w8t/setting/getSystemSetting', '查看系统设置']),
                    item('保存设置', ['/api/w8t/setting/saveSystemSetting', '保存系统设置']),
                    item('同步用户', ['/api/w8t/setting/syncLdapUser', '同步 LDAP 用户']),
                ],
            },
        ],
    },
];

const OTHER_MODULE_NAMES = {
    topology: '拓扑管理',
    event: '告警事件',
    tenant: '租户管理',
    user: '用户管理',
    setting: '系统设置',
    subscribe: '告警订阅',
};

const normalizeApiList = (value) => {
    if (!Array.isArray(value)) return [];
    return value.map((v) => (typeof v === 'string' ? v : v?.api)).filter(Boolean);
};

// 构建模块列表，并把目录未覆盖的额外权限归入「其他权限」，避免历史权限被隐藏或丢失
export function buildPermissionModules(extraPermissions = []) {
    const modules = BASE_PERMISSION_MODULES.map((m) => ({
        ...m,
        rows: m.rows.map((r) => ({
            ...r,
            points: r.points.map((p) => ({ ...p, perms: p.perms.map((x) => ({ ...x })) })),
        })),
    }));

    const knownApis = new Set();
    modules.forEach((m) => m.rows.forEach((r) => r.points.forEach((p) => p.perms.forEach((x) => knownApis.add(x.api)))));

    const extraMap = new Map();
    const collectExtra = (list) => {
        if (!Array.isArray(list)) return;
        list.forEach((entry) => {
            const api = typeof entry === 'string' ? entry : entry?.api;
            if (!api || knownApis.has(api)) return;
            const key = typeof entry === 'object' && entry?.key ? entry.key : api;
            if (!extraMap.has(api)) extraMap.set(api, { api, key });
        });
    };
    collectExtra(extraPermissions);

    if (extraMap.size > 0) {
        const grouped = new Map();
        extraMap.forEach((perm) => {
            const segments = perm.api.split('/').filter(Boolean);
            const prefix = segments[1] || 'other';
            if (!grouped.has(prefix)) grouped.set(prefix, []);
            grouped.get(prefix).push(perm);
        });

        const rows = Array.from(grouped.entries()).map(([prefix, perms]) => ({
            name: OTHER_MODULE_NAMES[prefix] || prefix,
            points: perms.map((p) => ({ label: p.key || p.api, perms: [{ api: p.api, key: p.key }] })),
        }));

        modules.push({
            key: 'other',
            name: '其他权限',
            rows,
        });
    }

    return modules;
}

export function getPermKeyMap(value = []) {
    const map = new Map();
    if (Array.isArray(value)) {
        value.forEach((entry) => {
            if (entry && typeof entry === 'object' && entry.api && entry.key) {
                map.set(entry.api, entry.key);
            }
        });
    }
    return map;
}

export { normalizeApiList };
