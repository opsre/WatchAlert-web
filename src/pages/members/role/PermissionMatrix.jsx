import React, { useMemo, useState, useEffect } from 'react';
import { Checkbox } from 'antd';
import { BASE_PERMISSION_MODULES, buildPermissionModules, getPermKeyMap, normalizeApiList } from './permissionCatalog';

const ALL_CATALOG_APIS = new Set();
BASE_PERMISSION_MODULES.forEach((m) => m.rows.forEach((r) => r.points.forEach((p) => p.perms.forEach((x) => ALL_CATALOG_APIS.add(x.api)))));

const PermissionMatrix = ({ value = [], onChange, disabled = false, extraPermissions = [], maxHeight = 440 }) => {
    const [activeModuleKey, setActiveModuleKey] = useState('');

    const selectedSet = useMemo(() => new Set(normalizeApiList(value)), [value]);

    // 当前选中但不在固定目录里的权限，用于兜底渲染「其他权限」模块
    const unknownKey = useMemo(() => {
        const unknown = normalizeApiList(value).filter((api) => !ALL_CATALOG_APIS.has(api));
        return unknown.sort().join(',');
    }, [value]);

    const extraList = useMemo(() => {
        const fromUnknown = unknownKey ? unknownKey.split(',').map((api) => ({ api, key: api })) : [];
        return [...extraPermissions, ...fromUnknown];
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [extraPermissions, unknownKey]);

    const modules = useMemo(() => buildPermissionModules(extraList), [extraList]);

    const catalogKeyMap = useMemo(() => {
        const map = getPermKeyMap(extraList);
        const getValueKeyMap = getPermKeyMap(value);
        getValueKeyMap.forEach((k, api) => map.set(api, k));
        modules.forEach((m) => m.rows.forEach((r) => r.points.forEach((p) => p.perms.forEach((x) => map.set(x.api, x.key)))));
        return map;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [modules, extraList, value]);

    useEffect(() => {
        if (!modules.length) return;
        if (!modules.some((m) => m.key === activeModuleKey)) {
            setActiveModuleKey(modules[0].key);
        }
    }, [modules, activeModuleKey]);

    const activeModule = modules.find((m) => m.key === activeModuleKey) || modules[0];

    const emitChange = (nextSet) => {
        if (!onChange) return;
        const result = [];
        nextSet.forEach((api) => {
            result.push({ key: catalogKeyMap.get(api) || api, api });
        });
        onChange(result);
    };

    const toggleApis = (apis, checked) => {
        const next = new Set(selectedSet);
        apis.forEach((api) => {
            if (checked) next.add(api);
            else next.delete(api);
        });
        emitChange(next);
    };

    const getPointState = (point) => {
        const apis = point.perms.map((x) => x.api);
        const checkedCount = apis.filter((api) => selectedSet.has(api)).length;
        return {
            checked: apis.length > 0 && checkedCount === apis.length,
            indeterminate: checkedCount > 0 && checkedCount < apis.length,
            apis,
        };
    };

    const getGroupState = (points) => {
        const allApis = points.flatMap((p) => p.perms.map((x) => x.api));
        const checkedCount = allApis.filter((api) => selectedSet.has(api)).length;
        return {
            checked: allApis.length > 0 && checkedCount === allApis.length,
            indeterminate: checkedCount > 0 && checkedCount < allApis.length,
            allApis,
        };
    };

    if (!activeModule) return null;

    const modulePoints = activeModule.rows.flatMap((r) => r.points);
    const moduleState = getGroupState(modulePoints);

    const rowBorderColor = '#eef0f3';

    return (
        <div
            className={disabled ? 'permission-matrix permission-matrix-readonly' : 'permission-matrix'}
            style={{
                display: 'flex',
                border: `1px solid ${rowBorderColor}`,
                borderRadius: 6,
                overflow: 'hidden',
                background: '#fff',
            }}
        >
            <style>{`
                .permission-matrix-readonly .ant-checkbox-wrapper-disabled {
                    color: rgba(0, 0, 0, 0.65);
                    cursor: default;
                }
                .permission-matrix-readonly .ant-checkbox-disabled + span {
                    color: rgba(0, 0, 0, 0.65);
                }
                .permission-matrix-readonly .ant-checkbox-wrapper-disabled .ant-checkbox-disabled {
                    background-color: transparent;
                }
                .permission-matrix-readonly .ant-checkbox-wrapper-disabled .ant-checkbox-checked .ant-checkbox-inner {
                    background-color: #1677ff;
                    border-color: #1677ff;
                }
                .permission-matrix-readonly .ant-checkbox-wrapper-disabled .ant-checkbox-indeterminate .ant-checkbox-inner {
                    background-color: #fff;
                    border-color: #1677ff;
                }
                .permission-matrix-readonly .ant-checkbox-wrapper-disabled .ant-checkbox-indeterminate .ant-checkbox-inner::after {
                    background-color: #1677ff;
                }
            `}</style>

            {/* 左侧模块导航 */}
            <div style={{ width: 200, flexShrink: 0, borderRight: `1px solid ${rowBorderColor}` }}>
                <div
                    style={{
                        height: 48,
                        display: 'flex',
                        alignItems: 'center',
                        paddingLeft: 20,
                        background: '#f7f8fa',
                        color: 'rgba(0, 0, 0, 0.65)',
                        fontSize: 13,
                        borderBottom: `1px solid ${rowBorderColor}`,
                    }}
                >
                    模块名称
                </div>
                <div style={{ maxHeight: maxHeight, overflowY: 'auto' }}>
                    {modules.map((m) => {
                        const active = m.key === activeModule.key;
                        return (
                            <div
                                key={m.key}
                                onClick={() => setActiveModuleKey(m.key)}
                                style={{
                                    height: 46,
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '0 20px',
                                    cursor: 'pointer',
                                    fontSize: 14,
                                    color: active ? '#1677ff' : 'rgba(0, 0, 0, 0.85)',
                                    background: active ? '#eaf3ff' : '#fff',
                                    transition: 'background 0.2s, color 0.2s',
                                }}
                            >
                                {m.name}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 右侧操作对象与权限矩阵 */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '210px minmax(0, 1fr)',
                        columnGap: 12,
                        alignItems: 'center',
                        height: 48,
                        padding: '0 20px',
                        background: '#f7f8fa',
                        borderBottom: `1px solid ${rowBorderColor}`,
                        color: 'rgba(0, 0, 0, 0.65)',
                        fontSize: 13,
                    }}
                >
                    <Checkbox
                        disabled={disabled}
                        checked={moduleState.checked}
                        indeterminate={moduleState.indeterminate}
                        onChange={(e) => toggleApis(moduleState.allApis, e.target.checked)}
                    >
                        <span style={{ color: disabled ? undefined : 'rgba(0, 0, 0, 0.65)' }}>操作对象</span>
                    </Checkbox>
                    <div>权限</div>
                </div>

                <div style={{ maxHeight: maxHeight, overflowY: 'auto' }}>
                    {activeModule.rows.map((row, idx) => {
                        const rowState = getGroupState(row.points);
                        return (
                            <div
                                key={row.name}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '210px minmax(0, 1fr)',
                                    columnGap: 12,
                                    alignItems: 'center',
                                    padding: '14px 20px',
                                    borderBottom: idx === activeModule.rows.length - 1 ? 'none' : `1px solid ${rowBorderColor}`,
                                }}
                            >
                                <Checkbox
                                    disabled={disabled}
                                    checked={rowState.checked}
                                    indeterminate={rowState.indeterminate}
                                    onChange={(e) => toggleApis(rowState.allApis, e.target.checked)}
                                >
                                    <span style={{ fontWeight: 500, color: disabled ? undefined : 'rgba(0, 0, 0, 0.85)' }}>{row.name}</span>
                                </Checkbox>

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 24px' }}>
                                    {row.points.map((point) => {
                                        const st = getPointState(point);
                                        return (
                                            <Checkbox
                                                key={point.label}
                                                disabled={disabled}
                                                checked={st.checked}
                                                indeterminate={st.indeterminate}
                                                onChange={(e) => toggleApis(st.apis, e.target.checked)}
                                                style={{ marginRight: 0, marginInlineStart: 0 }}
                                            >
                                                {point.label}
                                            </Checkbox>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default PermissionMatrix;
