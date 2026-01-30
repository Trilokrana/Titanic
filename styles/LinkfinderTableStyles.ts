import Select from "@/components/Customized/Select";
import { Checkbox, Collapse, Pagination, Space } from "antd";
import styled from "styled-components";

export const CustomCollapse = styled(Collapse)`
  & .ant-collapse-header {
    display: none !important;
  }
  & .ant-collapse-content-box {
    padding: 0 !important;
  }
`;

export const JointInputPrice = styled(Space)`
  & .ant-input-number {
    width: 100%;
    height: 40px;
    padding: 12px;
    display: flex;
    justify-content: center;
    align-items: center;
    background: "#fff";
    border-color: "#ccc";
  }

  & .ant-input-number-focused {
    border-color: "#3D50EA" !important;
  }

  & input {
    text-align: center !important;
    font-size: 12px !important;
    color: "#000000";
    background-color: transparent; // Optional if input inherits from parent
  }

  .ant-input-number-handler-wrap {
    .ant-input-number-handler {
      &:hover {
        .ant-input-number-handler-up-inner,
        .ant-input-number-handler-down-inner {
          color: "#3D50EA" !important;
        }
      }
    }
  }

  .ant-input-number-input-wrap input {
    box-shadow: none;
    outline: none;
  }
`;
export const JointInput = styled(Space)`
  width: 100%;

  .ant-input {
    width: 100%;
    height: 40px;
    padding: 0 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center !important;
    font-size: 12px !important;
    border-radius: 4px;
    border-color: "#eaecf0";
    background: "#fff";
    color: "#000000";
  }

  .ant-input:focus,
  .ant-input-focused {
    border-color: "#3d50ea" !important;
    box-shadow: none !important;
    outline: none !important;
  }

  .ant-input::placeholder {
    color: "#cfd0d1" !important;
  }
`;

export const StyledCheckbox = styled(Checkbox)`
  .ant-checkbox-inner {
    border-color: "#ccc" !important;
    background-color: "#fff" !important;
  }

  .ant-checkbox-inner:after {
    border-color: "#fff";
  }

  .ant-checkbox-checked .ant-checkbox-inner {
    border-color: "#3D50EA" !important;
    background-color: "#3D50EA" !important;
  }
`;

export const StyledSelect = styled(Select) <{
  isHighlighted?: boolean;
}>`
  & .ant-select-selector {
    border-color: "#ccc" !important;
    background: "#fff" !important;
    height: 40px !important;
    padding: 4px 4px;
    color: "#000000" !important;
  }

  // /* Center the placeholder text */
  & .ant-select-selection-placeholder {
     display: flex !important;
     align-items: center !important;
     padding-inline-start: 0 !important;
     color: "#000000" !important;
  }


  & .ant-select-selector:hover {
    border-color: "#3D50EA" !important;
  }

  .ant-select-selection-item {
    background: transparent !important;
    border-color: "#ccc" !important;
  }

  input {
    box-shadow: none !important;
    font-size: 12px;
  }

  &:hover .ant-select-selection-placeholder {
    color: "#3D50EA" !important;
  }

  &:hover .ant-select-arrow {
    color: "#3D50EA" !important;
  }

  ${({ isHighlighted }) =>
    isHighlighted &&
    `
    .ant-select-selector {
        border-color: "#3D50EA" !important;
    }
    .ant-select-selection-placeholder {
      color: "#3D50EA" !important;
    }
    .ant-select-arrow {
        color: "#3D50EA" !important;
    }
  `}
`;

export const StyledPagination = styled(Pagination)`
  .ant-pagination-item,
  .ant-pagination-prev,
  .ant-pagination-next {
    border: "1px solid #d9d9d9";
    background-color: "inherit";
  }

  .ant-pagination-item a {
    color: "inherit";
  }

  .ant-pagination-item-active {
    background-color: "inherit";
    border-color: "#1677ff";
    color: "#1677ff";
  }

  .ant-pagination-item-active:hover {
    border-color: "#1677ff";
    color: "#1677ff";
  }

  .ant-pagination-item-active a {
    color: "#1677ff";
  }
  .ant-pagination-item-active:hover a {
    color: "#1677ff";
  }
`;
