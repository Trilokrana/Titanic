import { Switch as AntSwitch } from "antd";
import styled from "styled-components";

const Switch = styled(AntSwitch)<{ $color?: string }>`
  background: #f2f4f7;
  transform: scale(1.1);
  margin: 0 3px;

  .ant-switch:hover:not(.ant-switch-disabled) {
    background: #f2f4f7 !important;
  }
  .ant-switch-inner-unchecked {
    color: #47546780 !important;
  }
  .ant-switch:hover .ant-switch-inner > * {
    color: #fff !important;
  }
  .ant-switch-inner:hover > * {
    color: #fff !important;
  }
  ${(props) =>
    !!props.$color &&
    `
    &.ant-switch-checked {
      background: ${props.$color} !important;
    }
  `}
`;

export default Switch;
