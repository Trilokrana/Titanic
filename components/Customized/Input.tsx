import { Input as AntInput } from "antd";
import styled from "styled-components";

const Input = styled(AntInput)<{ $height?: string }>`
  height: ${(props) => props.$height ?? "44px"};
  border-radius: 8px;
  border-color: #eaecf0;
  &.ant-input-affix-wrapper .ant-input-prefix {
    margin-right: 8px;
  }

  & .ant-input {
    font-size: 14px;

    &::placeholder {
      color: #344054;
      opacity: 1; /* Firefox */
    }

    &::-ms-input-placeholder {
      /* Edge 12 -18 */
      color: #344054;
    }
  }
`;

export default Input;
