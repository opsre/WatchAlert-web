import { AutoComplete } from "antd";
import { formatMappingValue } from "./mappingTemplateUtils";

// 带样例值预览的字段路径选择器：支持下拉选择与手动输入
export const MappingFieldPicker = ({
  value,
  onChange,
  options = [],
  placeholder,
  ...rest
}) => {
  const autoOptions = options.map((item) => ({
    value: item.path,
    label: (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span style={{ fontFamily: "monospace", fontSize: 12 }}>
          {item.path}
        </span>
        <span
          style={{
            color: "#8c8c8c",
            fontSize: 12,
            maxWidth: 150,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {formatMappingValue(item.value)}
        </span>
      </div>
    ),
  }));

  return (
    <AutoComplete
      value={value}
      onChange={onChange}
      options={autoOptions}
      placeholder={placeholder}
      allowClear
      filterOption={(input, option) =>
        String(option?.value || "")
          .toLowerCase()
          .includes(String(input || "").toLowerCase())
      }
      style={{ width: "100%" }}
      {...rest}
    />
  );
};
