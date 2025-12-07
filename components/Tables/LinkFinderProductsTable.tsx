import { QuestionMarkCircleIcon } from "@/components/Icons";
import { useTheme } from "@/components/theme-provider";
import { TRecommendedProduct, TSearchData } from "@/types/search";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";
import { Popover } from "antd";
import { cn } from "@/utils/cn";
import { Spinner } from "flowbite-react";
import { useLocale, useTranslations } from "next-intl";
import React from "react";
import styled from "styled-components";
import Show from "../Others/Show";
import ProductRow from "../Linkfinder/ProductRow";

const ProductsTable = styled.table<{ darkMode: boolean }>`
  th {
    border-top: ${({ darkMode }) =>
      darkMode ? "1px solid #FFFFFF1A" : "1px solid #E5E7EB"};
    border-bottom: ${({ darkMode }) =>
      darkMode ? "1px solid #FFFFFF1A" : "1px solid #E5E7EB"};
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
  title: string;
  content: string;
  sortDirection?: string;
  titleContainerClass?: string;
}

export const TablePopover: React.FC<TablePopoverProps> = ({
  title,
  content,
  sortDirection,
  titleContainerClass,
}) => {
  const t = useTranslations("global");
  return (
    <Popover
      placement="bottom"
      content={
        <div className="w-[300px] text-12 leading-18 normal-case">
          <div className="font-normal">{t(content)}</div>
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
          className={cn("relative text-14 font-medium", {
            "!font-[700]": title === "Price",
          })}
        >
          {t(title)}
        </div>
        <div className="relative flex items-center gap-1">
          <QuestionMarkCircleIcon
            className="w-[12px] h-[12px] ml-[2px]"
            strokeWidth={2.5}
          />
          <Show IF={title !== "Publisher"}>
            <div className="flex flex-col -mr-2">
              <ChevronUpIcon
                className={cn("w-[9px] stroke-content -mb-[2px]", {
                  "stroke-white": sortDirection === "DESC",
                  "stroke-slate-500": sortDirection === "ASC",
                })}
              />
              <ChevronDownIcon
                className={cn("w-[9px] stroke-content -mb-[2px]", {
                  "stroke-white": sortDirection === "ASC",
                  "stroke-slate-500": sortDirection === "DESC",
                })}
              />
            </div>
          </Show>
        </div>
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
  const { darkMode } = useTheme();
  const t = useTranslations("global");

  return (
    <ProductsTable
      darkMode={darkMode}
      className="table-auto w-full text-[#CECFD2]"
    >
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
        <col className="w-[100px]" />
      </colgroup>
      <thead>
        <tr className="text-[#94969C] dark:text-[#6B6B6C]">
          <th className="pl-[8px] transition-all cursor-pointer">
            <TablePopover
              title="Publisher"
              content={t(
                "The website or portal where you can publish your backlink."
              )}
              titleContainerClass="!justify-start"
            />
          </th>
          <th className=" py-[12px]"></th>
          <th
            className={cn(" transition-all cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800": sorting?.col === "TRAFFIC",
            })}
            onClick={() => onSort("TRAFFIC")}
          >
            <TablePopover
              title="Traffic"
              sortDirection={
                sorting?.col === "TRAFFIC" ? (sorting.asc ? "ASC" : "DESC") : ""
              }
              content={t("Number of monthly visitors from Google search.")}
            />
          </th>
          <th
            className={cn(" transition-all cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800": sorting?.col === "DR",
            })}
            onClick={() => onSort("DR")}
          >
            <TablePopover
              title="DR"
              sortDirection={
                sorting?.col === "DR" ? (sorting.asc ? "ASC" : "DESC") : ""
              }
              content={t(
                "The Domain Rating describes how strong a publisher's link profile is on a scale from 0 to 100. The higher, the better."
              )}
            />
          </th>
          <th
            className={cn(" transition-all cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800": sorting?.col === "RL_RATIO",
            })}
            onClick={() => onSort("RL_RATIO")}
          >
            <TablePopover
              title="R/L"
              sortDirection={
                sorting?.col === "RL_RATIO"
                  ? sorting.asc
                    ? "ASC"
                    : "DESC"
                  : ""
              }
              content={t(
                "The Referring/Linked Domains Ratio describes the ratio of incoming to outgoing links of a publisher. The higher, the better. We do not recommend purchasing R/L values below 0.5!"
              )}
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
              title="X"
              sortDirection={
                sorting?.col === "COMPETITORS_MATCHED"
                  ? sorting.asc
                    ? "ASC"
                    : "DESC"
                  : ""
              }
              content={t(
                "Number of competitors that already have this backlink. The more, the better."
              )}
            />
          </th>
          <th
            className={cn(" transition-all cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800": sorting?.col === "POINTS",
            })}
            onClick={() => onSort("POINTS")}
          >
            <TablePopover
              title="Score"
              sortDirection={
                sorting?.col === "POINTS" ? (sorting.asc ? "ASC" : "DESC") : ""
              }
              content={t(
                "The score indicates how well the respective link can impact your website. The higher, the better!"
              )}
            />
          </th>
          <th
            className={cn(" transition-all cursor-pointer", {
              "bg-[#F4F7FA] dark:bg-gray-800": sorting?.col === "PRICE",
            })}
            onClick={() => onSort("PRICE")}
          >
            <TablePopover
              title={t("Price")}
              sortDirection={
                sorting?.col === "PRICE" ? (sorting.asc ? "ASC" : "DESC") : ""
              }
              content={t(
                "One-time price for publishing an article including a dofollow backlink for an unlimited period."
              )}
            />
          </th>
          <Show IF={showExplicitOnly}>
            <th className=" transition-all cursor-pointer whitespace-nowrap pr-[24px]">
              <TablePopover
                title={t("Explcit Topics")}
                content={t(
                  "Topic of the pages the backlink can refer to. Move your cursor over the icon to view the category"
                )}
              />
            </th>
          </Show>
          <th className=""></th>
        </tr>
      </thead>
      <tbody>
        <Show IF={loading}>
          <tr className="text-content">
            <td colSpan={9}>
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
                <td colSpan={9}>
                  <div className="h-[200px] flex items-center justify-center">
                    <div className="max-w-[500px] text-center text-[#94969C] text-14 leading-24">
                      Leider konnten wir für diese Suchanfrage keine passenden
                      Backlinks finden. Ändere am besten das Keyword oder wende
                      dich an unseren Support.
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
