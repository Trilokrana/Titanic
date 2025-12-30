"use client";

import { Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import clsx from "clsx";

interface Table2Props<T> {
  columns: ColumnsType<T>;
  data: T[];
  rowKey: keyof T | ((record: T) => string);
  loading?: boolean;
  className?: string;
  scrollX?: number | true;
  scrollY?: number;
  onTableChange?: (pagination: any, filters: any, sorter: any) => void;
}

export default function Table2<T extends object>({
  columns,
  data,
  rowKey,
  loading = false,
  className,
  scrollX = true,
  scrollY,
  onTableChange,
}: Table2Props<T>) {
  return (
    <div className={clsx("ant-table-wrapper-custom", className)}>
      <Table<T>
        columns={columns}
        dataSource={data}
        rowKey={rowKey}
        loading={loading}
        pagination={false}
        size="middle"
        showHeader={true}
        bordered={false}
        onChange={onTableChange}
        scroll={{
          x: scrollX,
          y: scrollY,
        }}
      />
    </div>
  );
}