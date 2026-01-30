import { QuestionMarkCircleIcon } from "@/components/Icons";
import { useTheme } from "@/components/theme-provider";
import { TRecommendedProduct, TSearchData } from "@/types/search";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";
import { Popover } from "antd";
import { cn } from "@/utils/cn";
import Spinner from "@/components/Customized/Spinner";
import { useTranslations } from "next-intl";
import React from "react";
import styled from "styled-components";
import Show from "../Others/Show";
import ProductRow from "../Linkfinder/ProductRow";
import clsx from "clsx";
import { useShared } from "@/context/SharedContext";
import { hasRolePermission } from "@/utils/functions";

const ProductsTable = styled.table`
  th {
    border-top: "1px solid #E5E7EB";
    border-bottom: "1px solid #E5E7EB";
  }
`;

interface LinkFinderProductsTableProps {
  products: TRecommendedProduct[];
  data: TSearchData;
  loading: boolean;
  showExplicitOnly?: boolean;
  sorting?: { col: string; asc: boolean };
  onSort: (columnName: string) => void;
}

interface TablePopoverProps {
  title: React.ReactNode;
  content: React.ReactNode;
  sortDirection?: string;
  titleContainerClass?: string;
  showSort?: boolean;
  emphasize?: boolean;
}

export const TablePopover: React.FC<TablePopoverProps> = ({
  title,
  content,
  sortDirection,
  titleContainerClass,
  showSort = true,
  emphasize = false,
}) => {
  return (
    <Popover
      placement="bottom"
      content={
        <div className="w-[300px] text-12 leading-18 normal-case">
          <div className="font-normal">{content}</div>
        </div>
      }
    >
      <div
        className={cn(
          "py-[12px] px-[24px] dark:text-[#6B6B6C] flex items-center justify-end",
          titleContainerClass
        )}
      >
        <div
          className={clsx("relative text-14 font-medium", {
            "font-bold!": emphasize,
          })}
        >
          {title}
        </div>
        <Show IF={showSort}>
          <div className="relative flex items-center gap-1">
            <QuestionMarkCircleIcon
              className="w-[12px] h-[12px] ml-[2px]"
              strokeWidth={2.5}
            />
            <div className="flex flex-col -mr-2">
              <ChevronUpIcon
                className={clsx("w-[9px] stroke-content -mb-[2px]", {
                  "stroke-white": sortDirection === "DESC",
                  "stroke-slate-500": sortDirection === "ASC",
                })}
              />
              <ChevronDownIcon
                className={clsx("w-[9px] stroke-content -mb-[2px]", {
                  "stroke-white": sortDirection === "ASC",
                  "stroke-slate-500": sortDirection === "DESC",
                })}
              />
            </div>
          </div>
        </Show>
      </div>
    </Popover>
  );
};

export default function LinkFinderProductsTable({
  products,
  data,
  loading,
  showExplicitOnly = false,
  sorting,
  onSort,
}: LinkFinderProductsTableProps) {
  const { customer } = useShared();
  const t = useTranslations("LinkFinderProductsTable");
  const showActionsColumn = hasRolePermission(customer, "MANAGER");

  return (
    <ProductsTable className="table-auto w-full text-[#CECFD2]">
      <colgroup>
        <col className="w-[370px]" />
        <col className="w-[100px]" />
        <col className="w-[90px]" />
        <col className="w-[80px]" />
        <col className="w-[70px]" />
        <col className="w-[60px]" />
        <col className="w-[75px]" />
        <col className="w-[100px]" />
        <Show IF={showExplicitOnly}>
          <col className="w-[180px]" />
        </Show>
        <Show IF={showActionsColumn}>
          <col className="w-[100px]" />
        </Show>
      </colgroup>
      <thead>
        <tr className="!text-[#94969C] dark:!text-[#6B6B6C]">
          <th className="!pl-[28px] !px-0  !mr-auto !transition-all !cursor-pointer">
            <TablePopover
              title={t("publisher")}
              content={t("publisherTooltip")}
              titleContainerClass="justify-start"
              showSort={false}
            />
          </th>
          <th className="!py-[12px]"></th>
          <th
            className={cn(" !transition-all !cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800": sorting?.col === "TRAFFIC",
            })}
            onClick={() => onSort("TRAFFIC")}
          >
            <TablePopover
              title={t("traffic")}
              sortDirection={
                sorting?.col === "TRAFFIC" ? (sorting.asc ? "ASC" : "DESC") : ""
              }
              content={t("trafficTooltip")}
            />
          </th>
          <th
            className={cn(" transition-all cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800": sorting?.col === "DR",
            })}
            onClick={() => onSort("DR")}
          >
            <TablePopover
              title={t("dr")}
              sortDirection={
                sorting?.col === "DR" ? (sorting.asc ? "ASC" : "DESC") : ""
              }
              content={t("drTooltip")}
            />
          </th>
          <th
            className={cn(" transition-all cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800": sorting?.col === "RL_RATIO",
            })}
            onClick={() => onSort("RL_RATIO")}
          >
            <TablePopover
              title={t("rl")}
              sortDirection={
                sorting?.col === "RL_RATIO"
                  ? sorting.asc
                    ? "ASC"
                    : "DESC"
                  : ""
              }
              content={t("rlRatioTooltip")}
            />
          </th>
          <th
            className={cn(" transition-all cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800":
                sorting?.col === "COMPETITORS_MATCHED",
            })}
            onClick={() => onSort("COMPETITORS_MATCHED")}
          >
            <TablePopover
              title={t("x")}
              sortDirection={
                sorting?.col === "COMPETITORS_MATCHED"
                  ? sorting.asc
                    ? "ASC"
                    : "DESC"
                  : ""
              }
              content={t("competitorsMatchedTooltip")}
            />
          </th>
          <th
            className={cn(" transition-all cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800": sorting?.col === "POINTS",
            })}
            onClick={() => onSort("POINTS")}
          >
            <TablePopover
              title={t("score")}
              sortDirection={
                sorting?.col === "POINTS" ? (sorting.asc ? "ASC" : "DESC") : ""
              }
              content={t("scoreTooltip")}
            />
          </th>
          <th
            className={cn(" transition-all cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800": sorting?.col === "PRICE",
            })}
            onClick={() => onSort("PRICE")}
          >
            <TablePopover
              title={t("price")}
              sortDirection={
                sorting?.col === "PRICE" ? (sorting.asc ? "ASC" : "DESC") : ""
              }
              content={t("priceTooltip")}
              emphasize
            />
          </th>
          <Show IF={showExplicitOnly}>
            <th className=" transition-all cursor-pointer whitespace-nowrap pr-[24px]">
              <TablePopover
                title={t("explicitTopics")}
                content={t("explicitTopicsTooltip")}
                showSort={false}
              />
            </th>
          </Show>
          <Show IF={showActionsColumn}>
            <th className=""></th>
          </Show>
        </tr>
      </thead>
      <tbody>
        <Show IF={loading}>
          <tr className="text-content">
            <td
              colSpan={
                showExplicitOnly
                  ? showActionsColumn
                    ? 10
                    : 9
                  : showActionsColumn
                    ? 9
                    : 8
              }
            >
              <div className="h-[200px] flex items-center justify-center">
                <Spinner />
              </div>
            </td>
          </tr>
        </Show>
        <Show IF={!loading}>
          <>
            {products?.length ? (
              products.map((p, i) => (
                <ProductRow
                  key={i}
                  data={data}
                  p={p}
                  showExplicitOnly={showExplicitOnly}
                />
              ))
            ) : (
              <tr>
                <td
                  colSpan={
                    showExplicitOnly
                      ? showActionsColumn
                        ? 10
                        : 9
                      : showActionsColumn
                        ? 9
                        : 8
                  }
                >
                  <div className="h-[200px] flex items-center justify-center">
                    <div className="max-w-[500px] text-center text-[#94969C] text-14 leading-24">
                      {t("noResultsMessage")}
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </>
        </Show>
      </tbody>
    </ProductsTable>
  );
}
