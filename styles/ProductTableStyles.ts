import { Button, Collapse, Input, Modal, Select, Space, Table } from "antd";
import styled from "styled-components";

export const CustomCollapse = styled(Collapse)`
  margin-top: 0px !important;
  & .ant-collapse-header {
    display: none !important;
  }
  & .ant-collapse-content-box {
    padding: 0 !important;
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
    border-color: #eaecf0;
  }

  .ant-input:focus,
  .ant-input-focused {
    border-color: #3d50ea !important;
    box-shadow: none !important;
    outline: none !important;
  }
  .ant-input::placeholder {
    color: #cfd0d1 !important;
  }
`;

export const CustomTable = styled(Table)`
  td {
    color: #475467;
  }

  .ant-table-container {
    width: 100% !important;
    overflow-x: hidden !important;
  }

  .ant-table-body {
    overflow-x: hidden !important;
  }

  th.ant-table-cell {
    padding: 0px !important;
    font-size: 12px !important;
    font-weight: 500 !important;
    color: #475467bf !important;
  }

  .ant-pagination {
    padding-left: 24px;
    padding-right: 24px;

    .ant-pagination-item {
      &:hover {
        background: #fafbfc;
        a {
          opacity: 1;
        }
      }
      &:active {
        background: #f5f8fa;
        a {
          opacity: 1;
        }
      }

      a {
        opacity: 0.8;
        color: #475467;
        font-size: 14px;
        font-weight: 500;
      }
    }
    .ant-pagination-item-active {
      background: #f9fafb;
      border: 0;
      border-radius: 8px;
      a {
        opacity: 1;
        color: #1d2939;
      }
    }

    .ant-pagination-item-ellipsis {
      opacity: 0.75;
      color: #475467;
      font-size: 10px !important;
      font-weight: 500;
    }

    .ant-pagination-prev {
      display: flex;
      justify-content: center;
      align-items: center;
      margin-right: auto;
    }
    .ant-pagination-next {
      display: flex;
      justify-content: center;
      align-items: center;
      margin-left: auto;
    }

    .ant-pagination-jump-next,
    .ant-pagination-jump-prev {
      .anticon {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 32px;
      }
    }
  }

  .ant-table-expanded-row {
    display: table-row !important;

    .ant-table-cell {
      padding: 0 !important;
      border: none;
      background-color: white !important;
    }

    .ant-table-cell:hover {
      background-color: white !important;
    }

    .ant-collapse-header {
      display: none;
    }
    .ant-collapse-content-box {
      padding-left: 24px;
      padding-right: 24px;
      background: white !important;
      border-bottom: 1px solid #eaecf0;
    }
  }

  .ant-table-row {
    cursor: pointer;
  }

  /* expanded row styles */
  //   tr.expanded-row {
  //     background: white;
  //     position: relative;

  //     .ant-table-cell-fix-right {
  //       background: white;
  //       border-bottom-color: #eaecf0 !important;
  //     }

  //     td.ant-table-cell {
  //       border-bottom-color: transparent;
  //     }

  //     &::after {
  //       content: "";
  //       width: calc(100% - 48px);
  //       position: absolute;
  //       background-color: #eaecf0;
  //       height: 1px;
  //       bottom: 0;
  //       left: 24px;
  //     }
  //   }

  /* row background-color on hover */
  .ant-table-tbody > tr:hover > td {
    background-color: #f5f8fa !important;
  }
`;

export const CustomButton = styled(Button)`
  background: #f5f8fa;
  border: none !important;
  box-shadow: none !important;

  &:hover,
  &:focus,
  &:active {
    background: #f1f4f6;
    border: none !important;
    box-shadow: none !important;
    outline: none !important;
  }

  &:hover.hover-icon-75 .ant-btn-icon {
    opacity: 1;
  }
  &.hover-icon-75 .ant-btn-icon {
    opacity: 0.75;
  }

  &.hover-icon-change {
    .hover-icon {
      opacity: 0 !important;
    }
    &:hover {
      .base-icon {
        opacity: 0 !important;
      }
      .hover-icon {
        opacity: 1 !important;
      }
    }
  }
`;

export const SearchInput = styled(Input)`
  padding-left: 16px;
  padding-right: 16px;
  background: #f5f8fa;
  font-size: 14px;

  &:hover {
    background: #f1f4f6;
  }

  .ant-input-prefix {
    margin-right: 8px;
  }
`;

export const CustomSelect = styled(Select)`
  .ant-select-selector {
    background: #f5f8fa;
  }
  &.ant-select-filled:not(.ant-select-customize-input) .ant-select-selector {
    background: #f5f8fa;
    /* border: none !important; */
  }
  &.ant-select-filled:not(.ant-select-disabled):not(
      .ant-select-customize-input
    ):not(.ant-pagination-size-changer):hover
    .ant-select-selector {
    background: #f1f4f6;
  }
  /* .ant-select-selection-item {
      background: transparent !important;
      border: none !important;
    } */
  input {
    box-shadow: none !important;
    font-size: 12px;
  }
  .ant-select-selection-placeholder {
    font-size: 14px;
    margin-top: 4px;
  }
`;

export const CaptchaModal = styled(Modal)`
  .ant-modal-content {
    padding: 16px;
  }
`;
