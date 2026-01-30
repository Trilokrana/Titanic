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

export const JointInputPrice = styled(Space)<{
  darkMode?: boolean;
}>`
  & .ant-input-number {
    width: 100%;
    height: 40px;
    padding: 12px;
    display: flex;
    justify-content: center;
    align-items: center;
    background: ${({ darkMode }) => (darkMode ? "#0C111D" : "#fff")};
    border-color: ${({ darkMode }) => (darkMode ? "#333741" : "#ccc")};
  }

  & .ant-input-number-focused {
    border-color: ${({ darkMode }) =>
      darkMode ? "#e1ff00" : "#3D50EA"} !important;
  }

  & input {
    text-align: center !important;
    font-size: 12px !important;
    color: ${({ darkMode }) => (darkMode ? "#ffffff" : "#000000")};
    background-color: transparent; // Optional if input inherits from parent
  }

  .ant-input-number-handler-wrap {
    .ant-input-number-handler {
      color: ${({ darkMode }) => (darkMode ? "#ffffff" : "inherit")};
      &:hover {
        .ant-input-number-handler-up-inner,
        .ant-input-number-handler-down-inner {
          color: ${({ darkMode }) =>
            darkMode ? "#e1ff00" : "#3D50EA"} !important;
        }
      }
    }
  }

  .ant-input-number-input-wrap input {
    box-shadow: none;
    outline: none;
  }
`;
export const JointInput = styled(Space)<{
  darkMode?: boolean;
}>`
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
    border-color: ${({ darkMode }) => (darkMode ? "#333741" : "#eaecf0")};
    background: ${({ darkMode }) => (darkMode ? "#0C111D" : "#fff")};
    color: ${({ darkMode }) => (darkMode ? "#ffffff" : "#000000")};
  }

  .ant-input:focus,
  .ant-input-focused {
    border-color: ${({ darkMode }) =>
      darkMode ? "#e1ff00" : "#3d50ea"} !important;
    box-shadow: none !important;
    outline: none !important;
  }

  .ant-input::placeholder {
    color: ${({ darkMode }) => (darkMode ? "#ffffff40" : "#cfd0d1")} !important;
  }
`;

export const StyledCheckbox = styled(Checkbox)<{
  darkMode?: boolean;
}>`
  .ant-checkbox-inner {
    border-color: ${({ darkMode }) =>
      darkMode ? "#333741" : "#ccc"} !important;
    background-color: ${({ darkMode }) =>
      darkMode ? "#0C111D" : "#fff"} !important;
  }

  .ant-checkbox-inner:after {
    border-color: "#fff";
  }

  .ant-checkbox-checked .ant-checkbox-inner {
    border-color: ${({ darkMode }) =>
      darkMode ? "#e1ff00" : "#3D50EA"} !important;
    background-color: ${({ darkMode }) =>
      darkMode ? "#e1ff00" : "#3D50EA"} !important;
  }

  .ant-checkbox-checked .ant-checkbox-inner:after {
    border-color: ${({ darkMode }) => (darkMode ? "#222" : "#fff")} !important;
  }
`;

export const StyledSelect = styled(Select)<{
  isHighlighted?: boolean;
  darkMode?: boolean;
}>`
  & .ant-select-selector {
    border-color: ${({ darkMode }) =>
      darkMode ? "#333741" : "#ccc"} !important;
    background: ${({ darkMode }) => (darkMode ? "#0C111D" : "#fff")} !important;
    height: 40px !important;
    padding: 4px 4px;
    color: ${({ darkMode }) => (darkMode ? "#ffffff" : "#000000")} !important;
  }

  // /* Center the placeholder text */
  & .ant-select-selection-placeholder {
    display: flex !important;
    align-items: center !important;
    padding-inline-start: 0 !important;
    color: ${({ darkMode }) => (darkMode ? "#ffffff40" : "#000000")} !important;
  }

  & .ant-select-selector:hover {
    border-color: ${({ darkMode }) =>
      darkMode ? "#e1ff00" : "#3D50EA"} !important;
  }

  .ant-select-selection-item {
    background: transparent !important;
    border-color: ${({ darkMode }) =>
      darkMode ? "#333741" : "#ccc"} !important;
    color: ${({ darkMode }) => (darkMode ? "#ffffff" : "#000000")} !important;
  }

  input {
    box-shadow: none !important;
    font-size: 12px;
    color: ${({ darkMode }) => (darkMode ? "#ffffff" : "#000000")} !important;
  }

  &:hover .ant-select-selection-placeholder {
    color: ${({ darkMode }) => (darkMode ? "#e1ff00" : "#3D50EA")} !important;
  }

  &:hover .ant-select-arrow {
    color: ${({ darkMode }) => (darkMode ? "#e1ff00" : "#3D50EA")} !important;
  }

  .ant-select-arrow {
    color: ${({ darkMode }) => (darkMode ? "#ffffff" : "inherit")} !important;
  }

  ${({ isHighlighted, darkMode }) =>
    isHighlighted &&
    `
    .ant-select-selector {
        border-color: ${darkMode ? "#e1ff00" : "#3D50EA"} !important;
    }
    .ant-select-selection-placeholder {
      color: ${darkMode ? "#e1ff00" : "#3D50EA"} !important;
    }
    .ant-select-arrow {
        color: ${darkMode ? "#e1ff00" : "#3D50EA"} !important;
    }
  `}
`;

export const StyledPagination = styled(Pagination)<{
  darkMode?: boolean;
}>`
  .ant-pagination-item,
  .ant-pagination-prev,
  .ant-pagination-next {
    border: 1px solid ${({ darkMode }) => (darkMode ? "#333741" : "#d9d9d9")};
    background-color: ${({ darkMode }) => (darkMode ? "#0C111D" : "inherit")};
    color: ${({ darkMode }) => (darkMode ? "#ffffff" : "inherit")};
  }

  .ant-pagination-item a {
    color: ${({ darkMode }) => (darkMode ? "#ffffff" : "inherit")};
  }

  .ant-pagination-disabled {
    opacity: 0.4;
  }

  .ant-pagination-item-active {
    background-color: ${({ darkMode }) => (darkMode ? "#333741" : "inherit")};
    border-color: ${({ darkMode }) =>
      darkMode ? "#e1ff00" : "#1677ff"} !important;
    color: ${({ darkMode }) => (darkMode ? "#e1ff00" : "#1677ff")};
  }

  .ant-pagination-item-active:hover {
    border-color: ${({ darkMode }) =>
      darkMode ? "#e1ff00" : "#1677ff"} !important;
    color: ${({ darkMode }) => (darkMode ? "#e1ff00" : "#1677ff")};
  }

  .ant-pagination-item-active a {
    color: ${({ darkMode }) => (darkMode ? "#e1ff00" : "#1677ff")};
  }
  .ant-pagination-item-active:hover a {
    color: ${({ darkMode }) => (darkMode ? "#e1ff00" : "#1677ff")};
  }
`;
