import { Button as AntButton } from "antd";
import styled from "styled-components";

const Button = styled(AntButton)<{
  $iconRight?: boolean;
  $color?: string;
  $darkMode?: boolean;
}>`
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px !important;
  border-radius: 8px;

  &.ant-btn-icon-only {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 40px !important;
    width: 40px !important;
    min-width: 40px !important;
    padding: 0 !important;

    & .ant-btn-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 !important;
      margin-inline-end: 0 !important;
    }

    & svg {
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
  &.ant-btn-lg {
    height: 40px !important;
  }

  ${(props) =>
    props.$color &&
    `
    flex-direction: row-reverse;
    box-shadow: 0px 0px 10px 1px ${props.$color}70;
    & .ant-btn-icon {
      margin-right:0px;
      margin-inline-end:0px !important;
      margin-left:8px;
    }
    
  `}
  ${(props) =>
    !!props.$color
      ? `
    &.ant-btn {
        background-color: ${props.$color} !important;
        &:hover {
            opacity:0.8;
        }
    }
    `
      : `
    &.ant-btn-primary {
        background-color: #4c4cc3;
    }
    `}

    ${(props) =>
    props.$darkMode &&
    `
        &.ant-btn-primary {
            &:hover {
                color: #151E34 !important;
            }
        }
        `}
`;

export default Button;
