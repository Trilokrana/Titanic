import { Select } from "antd";
import styled from "styled-components";

const InputSelect = styled(Select)`
  padding: 0 !important;
  height: 42px !important;
  display: flex;
  align-items: center;
  & .ant-select-selector {
    height: 100% !important;
    padding: 8px 12px 8px 1rem !important;
    border: none !important;
    display: flex;
    align-items: center;
  }
  & input:focus {
    height: 100% !important;
    border: none !important;
    outline: none !important;
    box-shadow: none !important;
  }
`;

export default InputSelect;
