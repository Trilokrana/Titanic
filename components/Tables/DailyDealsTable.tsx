import { ExportIcon2, ShoppingBagIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { DailyDealsTableColumn } from "@/data/columns";
import { IProduct } from "@/types/product";
import {
  applyDiscount,
  formatNumber,
  generateArr,
  isCustomerDiscount,
} from "@/utils/functions";
import {
  addToWishList,
  getWishlist,
  removeFromWishList,
} from "@/utils/wishlist";
import { Skeleton } from "antd";
import { Table } from "flowbite-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { FlagIcon } from "../Customized/Illustrations";
import Ratings from "../Customized/Ratings";
import {
  HeadCell,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "../Customized/Table";
import CustomTooltip from "../Customized/Tooltip";
import FavoriteDropdown from "../Orders/FavoriteDropdown";

const DailyDealsTableWrapper = styled.div`
  /* th,
  th * {
    color: rgba(71, 84, 103, 0.66) !important;
  } */
`;

interface DailyDealsTableProps {
  products: IProduct[];
  activeSortColumn: string;
  loading?: boolean;
  skeletonRows?: number;
  onBuy: (index: number) => () => void;
  onSort: (col: string) => void;
  backUrl: string;
}

export default function DailyDealsTable({
  products,
  activeSortColumn,
  loading,
  skeletonRows = 20,
  onSort,
  onBuy,
  backUrl,
}: DailyDealsTableProps) {
  const { customer } = useShared();
  const t = useTranslations("global");
  const lang = useLocale();
  const router = useRouter();

  const [wishlist, setWishlist] = useState<string[]>([]);

  const handleSortClick = (col: string, allowSort: boolean) => () => {
    if (!allowSort) return;
    onSort(col);
  };

  const handleWishlistClick = (id: string) => () => {
    if (!wishlist.includes("" + id)) {
      addToWishList(id);
    } else {
      removeFromWishList(id);
    }
    setWishlist(getWishlist());
  };

  useEffect(() => {
    setWishlist(getWishlist());
  }, []);

  if (loading) {
    return (
      <DailyDealsTableWrapper className="px-[15px] overflow-y-hidden overflow-x-auto">
        <Table>
          <colgroup>
            {DailyDealsTableColumn.map((col, index) => (
              <col key={index} style={{ width: col.width ?? "auto" }} />
            ))}
          </colgroup>

          <TableHead className="bg-white divide-y static">
            {DailyDealsTableColumn.map((col, index) => (
              <HeadCell
                key={index}
                onClick={handleSortClick(
                  col.key ?? col.name,
                  !!col?.allow_sort
                )}
                className={`w-[20px] rounded-none cursor-pointer ${
                  activeSortColumn === col.key ? "bg-secondary" : "bg-white"
                }`}
              >
                <CustomTooltip hidden={!!!col.tooltip} content={col.tooltip}>
                  <button className="flex items-center">
                    <span className={!!col.key ? "" : "sr-only"}>
                      {t(col.name)}
                    </span>
                  </button>
                </CustomTooltip>
              </HeadCell>
            ))}
          </TableHead>

          <TableBody className="">
            {generateArr(skeletonRows).map((product, index) => (
              <TableRow
                key={index}
                className="cursor-pointer bg-white dark:border-gray-700 dark:bg-gray-800 rounded-lg"
              >
                <TableCell
                  colSpan={3}
                  className="whitespace-nowrap flex items-center  text-gray-900 dark:text-white"
                >
                  <Skeleton.Button
                    active
                    rootClassName="mr-3"
                    className="rounded-[0.5rem!important] h-[38px!important] w-[38px!important] min-w-[38px!important]"
                  />

                  <Skeleton.Input active className="w-[200px!important]" />
                </TableCell>
                <TableCell>
                  <Skeleton.Button
                    active
                    className="rounded-[0.25rem!important] h-[18px!important] w-[24px!important] min-w-[24px!important]"
                  />
                </TableCell>
                <TableCell>
                  <Skeleton.Button
                    active
                    className="rounded-[0.25rem!important] h-[16px!important] w-[16px!important] min-w-[16px!important]"
                  />
                </TableCell>
                <TableCell width="20px">
                  <Skeleton.Button
                    active
                    className="rounded-[0.5rem!important] h-[32px!important] w-[32px!important] min-w-[32px!important]"
                  />
                </TableCell>
                <TableCell className="w-[30px]">
                  <Skeleton.Button
                    active
                    className="rounded-[0.5rem!important] h-[32px!important] w-[32px!important] min-w-[32px!important]"
                  />
                </TableCell>
                <TableCell className="w-[30px]">
                  <Skeleton.Button
                    active
                    className="rounded-[0.5rem!important] h-[32px!important] w-[32px!important] min-w-[32px!important]"
                  />
                </TableCell>
                <TableCell>
                  <Skeleton.Button
                    active
                    className="rounded-[0.5rem!important] h-[32px!important] w-[64px!important] min-w-[64px!important]"
                  />
                </TableCell>
                <TableCell>
                  <Skeleton.Button
                    active
                    className="rounded-[0.5rem!important] h-[32px!important] w-[64px!important] min-w-[64px!important]"
                  />
                </TableCell>
                <TableCell>
                  <Skeleton.Button
                    active
                    className="rounded-[0.5rem!important] h-[32px!important] w-[96px!important] min-w-[96px!important]"
                  />
                </TableCell>
                <TableCell>
                  <Skeleton.Button
                    active
                    className="rounded-[0.5rem!important] h-[32px!important] w-[64px!important] min-w-[64px!important]"
                  />
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end items-center gap-3">
                    <Skeleton.Button
                      active
                      className="rounded-[0.5rem!important] h-[38px!important] w-[38px!important] min-w-[38px!important]"
                    />
                    <Skeleton.Button
                      active
                      className="rounded-[0.5rem!important] h-[38px!important] w-[38px!important] min-w-[38px!important]"
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DailyDealsTableWrapper>
    );
  }

  return (
    <DailyDealsTableWrapper className="px-[15px] overflow-y-hidden overflow-x-auto">
      <Table>
        <colgroup>
          {DailyDealsTableColumn.map((col, index) => (
            <col key={index} style={{ width: col.width ?? "auto" }} />
          ))}
        </colgroup>

        <TableHead className="bg-white divide-y static">
          {DailyDealsTableColumn.map((col, index) => (
            <HeadCell
              key={index}
              onClick={handleSortClick(col.key ?? col.name, !!col?.allow_sort)}
              className={`w-[20px] rounded-none cursor-pointer ${
                activeSortColumn === col.key ? "bg-secondary" : "bg-white"
              }`}
            >
              <CustomTooltip hidden={!!!col.tooltip} content={col.tooltip}>
                <button className="flex items-center">
                  <span className={!!col.key ? "" : "sr-only"}>
                    {t(col.name)}
                  </span>
                </button>
              </CustomTooltip>
            </HeadCell>
          ))}
        </TableHead>

        <TableBody className="">
          {products?.map((product, index) => (
            <TableRow
              key={product.ID}
              className="cursor-pointer bg-white dark:border-gray-700 dark:bg-gray-800 rounded-lg"
              onClick={() =>
                router.push(
                  `/backlinks/${encodeURIComponent(
                    product.DOMAIN
                  )}?backUrl=${encodeURIComponent(backUrl)}`
                )
              }
            >
              <TableCell className="whitespace-nowrap flex items-center  text-gray-900 dark:text-white">
                <div
                  onClick={() => {
                    router.push(
                      `/backlinks/${
                        product.DOMAIN
                      }?backUrl=${encodeURIComponent(backUrl)}`
                    );
                  }}
                  className="flex items-center"
                >
                  <button className="hover-white btn mr-[20px] min-h-[38px] p-[10px] rounded-[8px] border border-outline-2 hover:bg-secondary flex justify-center items-center">
                    <ExportIcon2 className="h-[20px] w-[20px]" />
                  </button>
                  <span className="w-[200px] whitespace-pre-wrap break-words">
                    {product.DOMAIN}
                  </span>
                  {/* {product.PREVIOUSLY_ORDERED && (
                    <ExclamationTriangleIcon className="h-[18px] w-[18px] min-w-[18px] ml-3" />
                  )} */}
                </div>
              </TableCell>
              <TableCell>
                <FlagIcon />
              </TableCell>
              <TableCell>
                <CustomTooltip
                  placement="top"
                  content={
                    <div className="text-center">
                      Es liegen noch keine Bewertungen für
                      <br /> diesen Publisher vor.
                    </div>
                  }
                >
                  <Ratings
                    singleStar
                    rating={product.OVERALL_RATING}
                    starClasses={
                      "h-[16px!important] w-[16px!important] mr-[0!important]"
                    }
                  />
                </CustomTooltip>
              </TableCell>
              <TableCell width="20px">{product.DR ?? "-"}</TableCell>
              <TableCell className="w-[30px]">
                <div className="w-[20px]">{product.DA ?? "-"}</div>
              </TableCell>
              <TableCell>{product.SI ?? "-"}</TableCell>
              <TableCell>{product.RD ?? "-"}</TableCell>
              <TableCell>
                {product.TRAFFIC ? formatNumber(+product.TRAFFIC, lang) : "-"}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="whitespace-nowrap price font-semibold text-[#C34B4B] line-through">
                    {formatNumber(
                      Math.ceil(
                        applyDiscount(
                          +product.PRICE,
                          customer?.CUSTOMER_DISCOUNT
                        )
                      ),
                      lang
                    )}
                    €
                  </span>
                  <span className="whitespace-nowrap price font-semibold text-[#6b7280]">
                    {formatNumber(
                      Math.ceil(
                        applyDiscount(
                          applyDiscount(
                            +product.PRICE,
                            customer?.CUSTOMER_DISCOUNT,
                            isCustomerDiscount(customer)
                          ),
                          product.SALE
                        )
                      ),
                      lang
                    )}
                    €
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <span
                  className={
                    "w-[55px] h-[30px] bg-[#ECFDF3] rounded-lg text-14 text-[#067647] font-bold flex items-center justify-center"
                  }
                >
                  -{product.SALE}%
                </span>
              </TableCell>
              <TableCell onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-end items-center gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onBuy(index)();
                    }}
                    className="relative hover-white btn pointer h-[38px] w-[38px] rounded-[8px] flex justify-center items-center text-content text-16 font-medium bg-transparent border border-outline-2 hover:bg-[#f5f8fa!important]"
                  >
                    <ShoppingBagIcon className="h-[22px] w-[22px] text-gray-500" />
                  </button>

                  <FavoriteDropdown
                    product={product.DOMAIN}
                    buttonClassName="bg-transparent rounded-[8px] hover-white border border-outline-2 hover:bg-[#f5f8fa!important]"
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </DailyDealsTableWrapper>
  );
}
