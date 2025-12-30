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
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { FlagIcon } from "../Customized/Illustrations";
import Ratings from "../Customized/Ratings";
import CustomTooltip from "../Customized/Tooltip";
import FavoriteDropdown from "../Orders/FavoriteDropdown";
import Table from "@/components/Customized/Table";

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

// Define the column interface
interface TableColumn {
  name: string;
  key?: string;
  width?: string;
  allow_sort?: boolean;
  tooltip?: string;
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

  // Cast DailyDealsTableColumn to the correct type
  const columns = DailyDealsTableColumn as TableColumn[];

  // Create table columns from DailyDealsTableColumn
  const tableColumns = columns.map((col) => {
    const columnKey = col.key || col.name;
    
    const column: any = {
      title: (
        <CustomTooltip hidden={!!!col.tooltip} content={col.tooltip}>
          <button 
            className="flex items-center"
            onClick={() => col?.allow_sort && onSort(columnKey)}
          >
            <span className={!!col.key ? "" : "sr-only"}>
              {t(col.name)}
            </span>
          </button>
        </CustomTooltip>
      ),
      key: columnKey,
      width: col.width ?? "auto",
      onHeaderCell: () => ({
        onClick: () => col?.allow_sort && onSort(columnKey),
        className: `rounded-none cursor-pointer ${
          activeSortColumn === columnKey ? "bg-secondary" : "bg-white"
        }`,
      }),
    };

    // Add render function based on column key
    column.render = (_: any, product: IProduct, index: number) => {
      const handleRowClick = () => {
        router.push(
          `/backlinks/${encodeURIComponent(
            product.DOMAIN
          )}?backUrl=${encodeURIComponent(backUrl)}`
        );
      };

      switch (columnKey) {
        case "DOMAIN":
          return (
            <div 
              className="whitespace-nowrap flex items-center text-gray-900 dark:text-white cursor-pointer"
              onClick={handleRowClick}
            >
              <button className="hover-white btn mr-[20px] min-h-[38px] p-[10px] rounded-[8px] border border-outline-2 hover:bg-secondary flex justify-center items-center">
                <ExportIcon2 className="h-[20px] w-[20px]" />
              </button>
              <span className="w-[200px] whitespace-pre-wrap break-words">
                {product.DOMAIN}
              </span>
            </div>
          );
        
        case "COUNTRY":
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
              <FlagIcon />
            </div>
          );
        
        case "RATINGS":
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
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
            </div>
          );
        
        case "DR":
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
              <span>{product.DR ?? "-"}</span>
            </div>
          );
        
        case "DA":
          return (
            <div onClick={handleRowClick} className="w-[20px] cursor-pointer">
              <span>{product.DA ?? "-"}</span>
            </div>
          );
        
        case "SI":
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
              <span>{product.SI ?? "-"}</span>
            </div>
          );
        
        case "RD":
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
              <span>{product.RD ?? "-"}</span>
            </div>
          );
        
        case "TRAFFIC":
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
              <span>
                {product.TRAFFIC ? formatNumber(+product.TRAFFIC, lang) : "-"}
              </span>
            </div>
          );
        
        case "PRICE":
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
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
            </div>
          );
        
        case "SALE":
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
              <span
                className={
                  "w-[55px] h-[30px] bg-[#ECFDF3] rounded-lg text-14 text-[#067647] font-bold flex items-center justify-center"
                }
              >
                -{product.SALE}%
              </span>
            </div>
          );
        
        case "ACTIONS":
          return (
            <div 
              className="flex justify-end items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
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
          );
        
        default:
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
              <span>-</span>
            </div>
          );
      }
    };

    return column;
  });

  if (loading) {
    // Create skeleton columns
    const skeletonColumns = columns.map((col) => {
      const columnKey = col.key || col.name;
      
      return {
        title: (
          <CustomTooltip hidden={!!!col.tooltip} content={col.tooltip}>
            <button className="flex items-center">
              <span className={!!col.key ? "" : "sr-only"}>
                {t(col.name)}
              </span>
            </button>
          </CustomTooltip>
        ),
        key: columnKey,
        width: col.width ?? "auto",
        render: () => {
          switch (columnKey) {
            case "DOMAIN":
              return (
                <div className="whitespace-nowrap flex items-center text-gray-900 dark:text-white">
                  <Skeleton.Button
                    active
                    rootClassName="mr-3"
                    className="rounded-[0.5rem!important] h-[38px!important] w-[38px!important] min-w-[38px!important]"
                  />
                  <Skeleton.Input active className="w-[200px!important]" />
                </div>
              );
            
            case "COUNTRY":
            case "RATINGS":
              return (
                <Skeleton.Button
                  active
                  className="rounded-[0.25rem!important] h-[18px!important] w-[24px!important] min-w-[24px!important]"
                />
              );
            
            case "DR":
            case "DA":
            case "SI":
            case "RD":
            case "TRAFFIC":
              return (
                <Skeleton.Button
                  active
                  className="rounded-[0.5rem!important] h-[32px!important] w-[32px!important] min-w-[32px!important]"
                />
              );
            
            case "PRICE":
            case "SALE":
              return (
                <Skeleton.Button
                  active
                  className="rounded-[0.5rem!important] h-[32px!important] w-[64px!important] min-w-[64px!important]"
                />
              );
            
            case "ACTIONS":
              return (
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
              );
            
            default:
              return (
                <Skeleton.Button
                  active
                  className="rounded-[0.5rem!important] h-[32px!important] w-[32px!important] min-w-[32px!important]"
                />
              );
          }
        },
      };
    });

    // Create skeleton data
    const skeletonData = generateArr(skeletonRows).map((_, index) => ({
      key: index,
      ID: index,
    }));

    return (
      <DailyDealsTableWrapper className="px-[15px]">
        <Table<any>
          columns={skeletonColumns}
          data={skeletonData}
          rowKey="key"
          loading={false}
          scrollX={true}
        />
      </DailyDealsTableWrapper>
    );
  }

  return (
    <DailyDealsTableWrapper className="px-[15px]">
      <Table<IProduct>
        columns={tableColumns}
        data={products}
        rowKey="ID"
        loading={false}
        scrollX={true}
      />
    </DailyDealsTableWrapper>
  );
}