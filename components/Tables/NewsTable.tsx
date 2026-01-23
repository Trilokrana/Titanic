// components/Tables/NewsTable.tsx
"use client";

import {
  ChevronUpDownIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { Tag, Popconfirm, Tooltip } from "antd";
import moment from "moment";
import { useTranslations } from "next-intl";

import Button from "@/components/Customized/Button"; // if you want to use your Button
import { Table } from "@/components/Customized/Table";
import Show from "@/components/Others/Show";
import { INewsItem } from "@/app/[locale]/(private)/admin/news/data";

interface NewsTableColumn {
  name: string;
  key: string;
  width?: string;
  allow_sort?: boolean;
}

const NewsColumns: NewsTableColumn[] = [
  {
    name: "TYPE",
    key: "TYPE",
    width: "140px",
    allow_sort: false,
  },
  {
    name: "TITLE",
    key: "TITLE",
    width: "320px",
    allow_sort: false,
  },
  {
    name: "DESCRIPTION",
    key: "DESCRIPTION",
    width: "380px",
    allow_sort: false,
  },
  {
    name: "AUTHOR",
    key: "AUTHOR_NAME",
    width: "180px",
    allow_sort: false,
  },
  {
    name: "PUBLISHED AT",
    key: "PUBLISHED_AT",
    width: "170px",
    allow_sort: true,
  },
  {
    name: "CREATED AT",
    key: "CREATED_AT",
    width: "160px",
    allow_sort: true,
  },
  {
    name: "ACTIONS",
    key: "ACTIONS",
    width: "140px",
    allow_sort: false,
  },
];

interface Props {
  news: INewsItem[];
  onEdit: (item: INewsItem) => void;
  onDelete: (id: number) => void;
  onPublishToggle: (id: number, shouldPublish: boolean) => void;
  onSort: (column: string) => void;
  activeSortColumn: string;
  displayColumns?: string[]; // optional – can be used later for column visibility
}

export default function NewsTable({
  news,
  onEdit,
  onDelete,
  onPublishToggle,
  onSort,
  activeSortColumn,
  displayColumns = NewsColumns.map((c) => c.key),
}: Props) {
  const t = useTranslations("AdminNews");

  // Filter columns if displayColumns is provided
  const filteredColumns = NewsColumns.filter((col) =>
    displayColumns.includes(col.key)
  );

  const handleSortClick = (key: string, allowSort?: boolean) => {
    if (!allowSort) return;
    onSort(key);
  };

  const tableColumns = filteredColumns.map((col) => ({
    title: (
      <button
        className="flex items-center whitespace-nowrap"
        onClick={() => handleSortClick(col.key, col.allow_sort)}
      >
        <span>{t(col.key.toLowerCase() as any)}</span>
        {col.allow_sort && (
          <ChevronUpDownIcon className="h-4 w-4 ml-1 text-gray-400" />
        )}
      </button>
    ),
    key: col.key,
    width: col.width ?? "auto",
    className: `rounded-none whitespace-nowrap ${
      activeSortColumn === col.key ? "bg-secondary" : ""
    }`,
    onHeaderCell: () => ({
      onClick: () => handleSortClick(col.key, col.allow_sort),
      className: `cursor-pointer ${activeSortColumn === col.key ? "bg-secondary" : ""}`,
    }),

    render: (_: any, item: INewsItem) => {
      const key = col.key;

      switch (key) {
        case "TYPE":
          return (
            <Tag
              color={item.TYPE === "blog" ? "blue" : "green"}
              className="text-xs font-medium px-2.5 py-1"
            >
              {t(item.TYPE)}
            </Tag>
          );

        case "TITLE":
          return (
            <div className="line-clamp-2 max-w-[300px]">
              {item.TITLE || "—"}
              {item.URL && (
                <a
                  href={item.URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-xs block mt-1"
                >
                  {t("viewArticle")}
                </a>
              )}
            </div>
          );

        case "DESCRIPTION":
          return (
            <Tooltip title={item.DESCRIPTION}>
              <div className="line-clamp-2 text-gray-600 text-sm">
                {item.DESCRIPTION || "—"}
              </div>
            </Tooltip>
          );

        case "AUTHOR_NAME":
          return (
            <div className="flex items-center gap-2">
              {item.AUTHOR_AVATAR && (
                <img
                  src={item.AUTHOR_AVATAR}
                  alt={item.AUTHOR_NAME}
                  className="w-7 h-7 rounded-full object-cover"
                />
              )}
              <span className="whitespace-nowrap">{item.AUTHOR_NAME || "—"}</span>
            </div>
          );

        case "PUBLISHED_AT":
          return item.PUBLISHED_AT ? (
            <div className="flex flex-col">
              <span className="text-green-700 font-medium">
                {moment(item.PUBLISHED_AT).format("DD.MM.YY")}
              </span>
              <span className="text-xs text-gray-500">
                {moment(item.PUBLISHED_AT).format("HH:mm")}
              </span>
            </div>
          ) : (
            <div className="w-[110px] h-8 text-sm rounded-md font-medium flex items-center justify-center bg-gray-100 text-gray-600">
              {t("draft")}
            </div>
          );

        case "CREATED_AT":
          return (
            <span className="text-gray-700">
              {moment(item.CREATED_AT).format("DD.MM.YY")}
            </span>
          );

        case "ACTIONS":
          return (
            <div className="flex items-center gap-2">
              <Tooltip title={t("edit")}>
                <button
                  onClick={() => onEdit(item)}
                  className="h-9 w-9 rounded-md flex items-center justify-center text-content hover-white bg-secondary transition-colors"
                >
                  <PencilSquareIcon className="h-5 w-5" />
                </button>
              </Tooltip>

              <Tooltip title={item.PUBLISHED_AT ? t("unpublish") : t("publish")}>
                <button
                  onClick={() => onPublishToggle(item.ID, !item.PUBLISHED_AT)}
                  className={`h-9 w-9 rounded-md flex items-center justify-center transition-colors ${
                    item.PUBLISHED_AT
                      ? "bg-green-100 text-green-700 hover:bg-green-200"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {item.PUBLISHED_AT ? "✓" : "→"}
                </button>
              </Tooltip>

              <Popconfirm
                title={t("deleteConfirmTitle")}
                description={t("deleteConfirmDesc")}
                onConfirm={() => onDelete(item.ID)}
                okText={t("yes")}
                cancelText={t("no")}
              >
                <Tooltip title={t("delete")}>
                  <button className="h-9 w-9 rounded-md flex items-center justify-center text-red-600 hover-white bg-red-50 hover:bg-red-100 transition-colors">
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </Tooltip>
              </Popconfirm>
            </div>
          );

        default:
          return <span>—</span>;
      }
    },
  }));

  return (
    <div className="px-[15px]">
      <Table<INewsItem>
        columns={tableColumns}
        data={news}
        rowKey="ID"
        loading={false}
        scrollX={true}
        // pagination={false}
      />
    </div>
  );
}