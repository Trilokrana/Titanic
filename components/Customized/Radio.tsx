import { Radio as AntRadio } from "antd";
import styled from "styled-components";

const RadioGroup = styled(AntRadio.Group)`
  display: flex;
  align-items: center;
  font-weight: 600;
  border-color: #d0d5dd !important;

  & .ant-radio-button-wrapper {
    font-size: 14px;
    border-color: #d0d5dd !important;
    &::before {
      padding: 0px !important;
      width: 0px !important;
    }
  }

  & .ant-radio-button-wrapper-checked {
    background-color: #f9fafb;
    color: #1d2939 !important;
  }
`;

export default RadioGroup;
