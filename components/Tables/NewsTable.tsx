"use client";

import moment from "moment";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Tag, Popconfirm, Tooltip } from "antd";
import { Table } from "@/components/Customized/Table";
import { INewsItem } from "@/app/[locale]/(private)/admin/news/data";
import {
  ChevronUpDownIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import Spinner from "../Customized/Spinner";

interface NewsTableColumn {
  name: string;
  key: keyof INewsItem | "ACTIONS";
  width?: string;
  allow_sort?: boolean;
  translationKey: string;
}

const NewsColumns: NewsTableColumn[] = [
  { name: "TYPE", key: "type", width: "140px", translationKey: "type" },
  { name: "TITLE", key: "title", width: "320px", translationKey: "titleColumn" },
  { name: "DESCRIPTION", key: "description", width: "380px", translationKey: "description" },
  { name: "AUTHOR", key: "author_name", width: "180px", translationKey: "author" },
  { name: "PUBLISHED AT", key: "published_at", width: "170px", allow_sort: true, translationKey: "publishedAt" },
  { name: "CREATED AT", key: "created_at", width: "160px", allow_sort: true, translationKey: "createdAt" },
  { name: "ACTIONS", key: "ACTIONS", width: "160px", translationKey: "actions" },
];

interface Props {
  news: INewsItem[];
  onEdit: (item: INewsItem) => void;
  onDelete: (id: string) => void;
  onPublishToggle: (id: string, shouldPublish: boolean) => void;
  onSort: (column: string) => void;
  activeSortColumn: string;
  displayColumns?: string[];
  publishLoading: Record<string, boolean>;
}

export default function NewsTable({
  news,
  onEdit,
  onDelete,
  onPublishToggle,
  onSort,
  activeSortColumn,
  publishLoading,
  displayColumns = NewsColumns.map((c) => c.key),
}: Props) {
  const t = useTranslations("AdminNews");

  const centeredBodyColumns = new Set(['type', 'published_at', 'created_at', 'ACTIONS']);

  const filteredColumns = NewsColumns.filter((col) =>
    displayColumns.includes(col.key as string)
  );

  const tableColumns = filteredColumns.map((col) => ({
    title: (
      <div className="flex items-center justify-center gap-1 select-none">
        <span>{t(`table.${col.translationKey}`)}</span>
        {col.allow_sort && (
          <ChevronUpDownIcon className="h-4 w-4 text-gray-400" />
        )}
      </div>
    ),
    key: col.key,
    width: col.width,
    onHeaderCell: () => ({
      onClick: () => col.allow_sort && onSort(col.key as string),
      className: `
        ${col.allow_sort ? "cursor-pointer hover:bg-gray-50" : ""}
        ${activeSortColumn === col.key ? "bg-gray-100" : ""}
        text-center
      `,
    }),
    onCell: () => ({
      className: centeredBodyColumns.has(col.key as string) ? "text-center align-middle" : "align-middle",
    }),
    render: (_: any, item: INewsItem) => {
      switch (col.key) {
        case "type":
          return (
            <div className="flex justify-center">
              <Tag
                color={item.type === "blog" ? "blue" : "green"}
                className="text-xs font-medium px-2.5 py-1 inline-flex"
              >
                {t(`table.${item.type}`)}
              </Tag>
            </div>
          );

        case "title":
          return (
            <div className="max-w-[300px] text-left">
              <div className="font-medium text-gray-900 line-clamp-2">
                {item.title || "—"}
              </div>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-xs mt-1 inline-block"
                >
                  {t("table.viewArticle")}
                </a>
              )}
            </div>
          );

        case "description":
          return (
            <Tooltip title={item.description}>
              <div className="line-clamp-2 text-gray-600 text-sm max-w-[360px] text-left">
                {item.description || "—"}
              </div>
            </Tooltip>
          );

        case "author_name":
          return (
            <div className="flex items-center gap-2">
              {item.author_avatar ? (
                <Image
                  width={28}
                  height={28}
                  src={item.author_avatar}
                  alt={item.author_name || "author"}
                  priority
                  loading="eager"
                  className="w-7 h-7 rounded-full border object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center">
                  <span className="text-xs text-gray-500">
                    {item.author_name?.charAt(0).toUpperCase() || "U"}
                  </span>
                </div>
              )}
              <span className="font-medium whitespace-nowrap capitalize">
                {item.author_name || "—"}
              </span>
            </div>
          );

        case "published_at":
          return item.published_at ? (
            <div className="flex flex-col items-center">
              <span className="text-green-700 font-medium">
                {moment(item.published_at).format("DD.MM.YY")}
              </span>
              <span className="text-xs text-gray-500">
                {moment(item.published_at).format("HH:mm")}
              </span>
            </div>
          ) : (
            <div className="flex justify-center">
              <span className="px-3 py-1 text-xs rounded-md bg-gray-100 text-gray-600 inline-block">
                {t("table.draft")}
              </span>
            </div>
          );

        case "created_at":
          return (
            <div className="flex flex-col items-center">
              <span className="text-gray-700 font-medium">
                {moment(item.created_at).format("DD.MM.YY")}
              </span>
              <span className="text-xs text-gray-500">
                {moment(item.created_at).format("HH:mm")}
              </span>
            </div>
          );

        case "ACTIONS":
          return (
            <div className="flex items-center gap-2 justify-center">
              <Tooltip title={t("table.edit")}>
                <button
                  onClick={() => onEdit(item)}
                  className="h-9 w-9 rounded-md border border-gray-200 bg-white hover:bg-blue-50 text-blue-600 flex items-center justify-center"
                >
                  <PencilSquareIcon className="h-5 w-5" />
                </button>
              </Tooltip>

              <Tooltip
                title={
                  item.published_at
                    ? t("table.unpublish")
                    : t("table.publish")
                }
              >
                <button
                  disabled={publishLoading[item.id]}
                  onClick={() =>
                    onPublishToggle(item.id, !Boolean(item.published_at))
                  }
                  className={`h-9 w-9 rounded-md border flex items-center justify-center
    ${item.published_at
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-gray-50 text-gray-600 border-gray-200"}
    ${publishLoading[item.id] ? "opacity-60 cursor-not-allowed " : ""}
  `}
                >
                  {publishLoading[item.id] ? (
                    <Spinner size={16} color="gray" />
                  ) : item.published_at ? (
                    "✓"
                  ) : (
                    "→"
                  )}
                </button>

              </Tooltip>

              <Popconfirm
                title={t("table.deleteConfirmTitle")}
                description={t("table.deleteConfirmDesc")}
                onConfirm={() => onDelete(item.id)}
                okText={t("table.yes")}
                cancelText={t("table.no")}
                okButtonProps={{ danger: true }}
              >
                <Tooltip title={t("table.delete")}>
                  <button className="h-9 w-9 rounded-md border border-gray-200 bg-white hover:bg-red-50 text-red-600 flex items-center justify-center">
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </Tooltip>
              </Popconfirm>
            </div>
          );

        default:
          return <div className="text-center">—</div>;
      }
    },
  }));

  return (
    <div>
      <Table<INewsItem>
        columns={tableColumns}
        data={news}
        rowKey="id"
        loading={false}
        scrollX={true}
        pagination={false}
      />
    </div>
  );
}