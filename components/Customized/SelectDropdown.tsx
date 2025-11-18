import { Select } from "antd";
import styled from "styled-components";

const CustomerSelect = styled(Select)`
  & .ant-select-selector {
    height: 40px !important;
    padding: 0 1.25rem !important;
    background-color: #f2f4f7 !important;
    border: none !important;
    display: flex;
    align-items: center;
  }
`;

interface SelectDropdownProps {
  options: Array<{ value: string; label: string }>;
  placeholder: string;
  selected: string;
  onChange: (value: string) => void;
  className?: string;
}

export default function SelectDropdown({
  options,
  placeholder,
  selected,
  onChange,
  className,
}: SelectDropdownProps) {
  return (
    <CustomerSelect
      id="countries"
      value={selected}
      placeholder={placeholder}
      onChange={(value: any) => onChange(value)}
      className={className}
    >
      <Select.Option value="">{placeholder}</Select.Option>
      {options.map((o, i) => (
        <Select.Option key={i} value={o.value}>
          {o.label}
        </Select.Option>
      ))}
    </CustomerSelect>
  );
}
