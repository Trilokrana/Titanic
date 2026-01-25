"use client";

import { Table as AntTable } from "antd";
import type { ColumnsType } from "antd/es/table";
import styled from "styled-components";

// Change: styled(Table.Head) -> styled.thead
export const TableHead = styled.thead`
  position: sticky;
  top: 0px;
  z-index: 10;
  box-shadow: none !important;
`;

// Change: styled(Table.HeadCell) -> styled.th
export const HeadCell = styled.th`
  position: sticky;
  top: 0px;
  background: #fff !important;
  font-size: 13px !important;
  font-weight: 500 !important;
  letter-spacing: 1.12px;
  color: #344054 !important;
  padding-top: 12px !important;
  padding-bottom: 12px !important;
  border-radius: 0px !important;
  border-top: 0px !important;
  border-bottom: 0px !important;
  text-transform: uppercase;
  white-space: nowrap;
  padding: 0 24px !important;
  &.head-compact {
    height: 36px;
    padding: 0 24px 2px !important;
    display: flex;
    align-items: flex-end;
    line-height: 1;
  }

  &.no-bottom-border {
    border-bottom: 0px !important;
  }

  &.head-bottom-touch {
    height: 44px;
    padding: 0 24px 2px 24px !important;
    display: flex;
    align-items: flex-end;
    line-height: 1;
  }

  &:first-child {
    padding-left: 0.75rem !important;
  }

  &::before {
    display: none !important;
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
  &.content-px-6 td {
    padding-left: 1.5rem !important;
    padding-right: 1.5rem !important;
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

interface CustomTableProps<T> {
  columns: ColumnsType<T>;
  data: T[];
  rowKey: keyof T | ((record: T) => string);
  loading?: boolean;
  className?: string;
  scrollX?: number | true;
  scrollY?: number;
  onTableChange?: (pagination: any, filters: any, sorter: any) => void;
  pagination?: false | object;
}

export const Table = <T extends object>({
  columns,
  data,
  rowKey,
  loading,
  className,
  scrollX,
  scrollY,
  onTableChange,
  pagination,
}: CustomTableProps<T>) => {
  return (
    <AntTable
      columns={columns}
      dataSource={data}
      rowKey={rowKey}
      loading={loading}
      className={className}
      onChange={onTableChange}
      pagination={pagination}
      scroll={{ x: scrollX, y: scrollY }}
      components={{
        header: {
          wrapper: TableHead,
          cell: HeadCell,
        },
        body: {
          wrapper: TableBody,
          row: TableRow,
          cell: TableCell,
        },
      }}
    />
  );
};
