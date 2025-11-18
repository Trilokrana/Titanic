import { Select as AntSelect } from "antd";
import styled from "styled-components";

const Select = styled(AntSelect)<{ $iconRight?: boolean }>`
  border: none !important;
  & .ant-select-selector {
    padding-left: 14px;
    padding-right: 14px;
    border-radius: 8px !important;
    border-color: #d0d5dd;
    height: 44px !important;
  }
  &.ant-select-multiple .ant-select-selection-item {
    background: #fff;
    font-size: 12px;
    border: 1px solid #d0d5dd;
    border-radius: 6px;
  }
`;

export default Select;
