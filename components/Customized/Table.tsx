import styled from "styled-components";

// Change: styled(Table.Head) -> styled.thead
export const TableHead = styled.thead`
  position: sticky;
  top: 0px;
  /* border-top: 1px solid #e5e7eb; */
  /* border-bottom: 1px solid #e5e7eb; */
`;

// Change: styled(Table.HeadCell) -> styled.th
export const HeadCell = styled.th`
  position: sticky;
  top: 0px;
  /* background: #fff; */
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 1.12px;
  color: #344054;
  padding: 0;
  border-radius: 0px !important;
  & > * {
    font-weight: 500;
    height: 44px;
    padding: 0px 24px;
    white-space: nowrap;
  }
  &:first-child > * {
    padding-left: 0.75rem !important;
  }
`;

// Change: styled(Table.Body) -> styled.tbody
export const TableBody = styled.tbody`
  padding: 15px;
  &:before {
    content: "@";
    display: block;
    line-height: 10px;
    text-indent: -99999px;
  }
  &:after {
    content: "@";
    display: block;
    line-height: 10px;
    text-indent: -99999px;
  }

  & button:hover {
    opacity: 0.7;
  }
`;

// Change: styled(Table.Row) -> styled.tr
export const TableRow = styled.tr`
  padding: 15px;

  &:hover .price {
    color: #6e32ff;
  }
  &:hover td {
    background: #4754670a;
    & .hover-white {
      background: #fff !important;
    }
  }
  &:hover .option-btn,
  &:hover .fav-btn {
    background: #fff;
  }
  &:hover {
    background: #fff;
    &.btn:hover {
      background: #ddf !important;
    }
  }
  & .option-btn:hover {
    background: #4c4cc3;
  }
  & .icon-btn svg .path {
    stroke: #344054;
    fill: transparent;
  }
  & .icon-btn:hover svg .path {
    stroke: #fff;
    fill: transparent;
  }
  & td:first-child {
    padding-left: 0.75rem !important;
  }
  & td:last-child {
    padding-right: 0.75rem !important;
  }
  &:hover td:first-child {
    border-top-left-radius: 10px;
    border-bottom-left-radius: 10px;
  }
  &:hover td:last-child {
    border-top-right-radius: 10px;
    border-bottom-right-radius: 10px;
  }

  & .option-btn:hover {
    /* background: #4C4CC3; */
    & svg {
      color: #fff;
      fill: #fff;
    }
  }
`;

// Change: styled(Table.Cell) -> styled.td
export const TableCell = styled.td`
  height: 72px;
  min-height: 72px;
  padding: 0 24px;
  font-size: 15px;
  font-weight: 400;
  color: #344054;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;
