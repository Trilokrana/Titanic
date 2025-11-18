import { Input as AntInput } from "antd";
import styled from "styled-components";

const Search = styled(AntInput)`
  display: flex;
  align-items: center;
  font-weight: 600;
  & .ant-input-prefix {
    margin-left: 0px;
    margin-right: 10px;
  }
`;

export default Search;
