"use client";

import { formatNumber } from "@/utils/functions";
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/20/solid";
import { InputNumber } from "antd";
import { cn } from "@/utils/cn";
import { useTranslations, useLocale } from "next-intl";
import { useState } from "react";

interface PaginationProps {
  activePage: number;
  maxPages: number;
  showJumper?: boolean;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  activePage,
  maxPages,
  onPageChange,
  showJumper = false,
}: PaginationProps) {
  const t = useTranslations("pagination");
  const lang = useLocale();

  const [jumpToPage, setJumpToPage] = useState<null | number>(null);

  const handlePageChange = (_page: number) => () => {
    onPageChange(_page);
  };

  const renderPaginationBtns = () =>
    Array.from({ length: Math.min(maxPages, 4) }, (_, i) => {
      const page = i + 1 + Math.max(0, activePage - 3);

      if (page >= maxPages) return;

      return (
        <button
          key={page}
          className={cn(
            `h-10 min-w-[2.5rem] px-[10px] !mr-3 rounded-[8px] hover:text-gray-600 hover:bg-secondary hover:font-semibold`,
            {
              "text-gray-600 bg-secondary font-medium": page === activePage,
              "bg-transparent text-gray-600 border border-outline-2":
                page !== activePage,
            }
          )}
          onClick={handlePageChange(page)}
        >
          {formatNumber(page, lang)}
        </button>
      );
    });

  if (!maxPages) {
    return null;
  }

  return (
    <div className="text-14 flex justify-end items-center">
      {activePage > 1 && (
        <button
          className="h-10 px-4 !mr-3 flex items-center justify-center bg-transparent border border-outline-2 text-gray-600 hover:bg-secondary hover:font-semibold hover:text-gray-600 rounded-[8px]"
          onClick={handlePageChange(1)}
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          {t("Previous Page")}
        </button>
      )}

      {activePage >= 4 && (
        <>
          <button
            className={`text-gray-600 h-10 px-[10px] min-w-[2.5rem] !mr-3 hover:bg-secondary hover:font-semibold hover:text-gray-600 ${
              1 === activePage
                ? "bg-secondary font-medium"
                : "bg-transparent border border-outline-2"
            } rounded-[8px]`}
            onClick={handlePageChange(1)}
          >
            1
          </button>
          <button
            className={`h-10 px-[10px] min-w-[2.5rem] !mr-3 bg-transparent border border-outline-2 rounded-[8px]`}
          >
            ...
          </button>
        </>
      )}

      {renderPaginationBtns()}

      {(activePage !== maxPages || maxPages < 5) && maxPages > 1 && (
        <button
          className={`h-10 px-[10px] min-w-[2.5rem] !mr-3 bg-transparent border border-outline-2 rounded-[8px]`}
        >
          ...
        </button>
      )}

      <button
        className={`h-10 px-[10px] min-w-[2.5rem] !mr-3 hover:bg-secondary hover:font-semibold hover:text-gray-600 ${
          maxPages === activePage
            ? "text-gray-600 bg-secondary font-medium"
            : "text-gray-600 bg-transparent border border-outline-2"
        } rounded-[8px]`}
        onClick={handlePageChange(maxPages)}
      >
        {formatNumber(maxPages, lang)}
      </button>

      <button
        disabled={activePage >= maxPages}
        className="h-10 px-4 flex items-center justify-center bg-transparent border border-outline-2 text-gray-600 hover:bg-secondary hover:font-semibold hover:text-gray-600 rounded-[8px]"
        onClick={handlePageChange(activePage + 1)}
      >
        {t("Next Page")}
        <ArrowRightIcon className="h-4 w-4 ml-2" />
      </button>

      {showJumper && (
        <div className="ml-5">
          <InputNumber
            size="large"
            placeholder="Jump To"
            className="text-14"
            value={jumpToPage}
            onChange={(e) => setJumpToPage(e)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !!jumpToPage) {
                // @ts-ignore
                e.target?.blur();
                handlePageChange(jumpToPage)();
                setJumpToPage(null);
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
