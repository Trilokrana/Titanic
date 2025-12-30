import {
  CopyIcon,
  ExclamationIcon,
  ExportIcon2,
  ShoppingBagIcon,
} from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { ProductsTableColumns } from "@/data/columns";
import { Countries } from "@/data/countries";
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
import { ChevronUpDownIcon } from "@heroicons/react/20/solid";
import { Popover, Skeleton, message } from "antd";
import { cn } from "@/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";
import Ratings from "../Customized/Ratings";
import CustomTooltip from "../Customized/Tooltip";
import FavoriteDropdown from "../Orders/FavoriteDropdown";
import Show from "../Others/Show";
import { MinusCircleIcon, MinusIcon } from "@heroicons/react/24/outline";
import Axios from "@/utils/axios";
import Table from "@/components/Customized/Table";

const CustomPopover = styled(Popover)``;

interface ProductsTableProps {
  products: IProduct[];
  activeSortColumn: string;
  loading?: boolean;
  skeletonRows?: number;
  onBuy: (index: number) => () => void;
  onSort: (col: string) => void;
  backUrl: string;
  showFavoriteRemove: boolean;
  project?: string;
  onFavRemove: () => void;
}

// Define the column interface
interface TableColumn {
  name: string;
  key?: string;
  width?: string;
  allow_sort?: boolean;
  tooltip?: string;
}

export default function OldProductsTable({
  products,
  backUrl,
  activeSortColumn,
  onSort,
  onBuy,
  loading,
  skeletonRows = 20,
  showFavoriteRemove = false,
  project,
  onFavRemove,
}: ProductsTableProps) {
  const router = useRouter();
  const t = useTranslations("global");
  const lang = useLocale();
  const { customer } = useShared();
  const { cart, setCustomer } = useShared();

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hoveredID, setHoveredId] = useState<string | null>(null);

  const handleSortClick = (col: string, allowSort: boolean) => () => {
    if (!allowSort) return;
    onSort(col);
  };

  const handleRemoveFavorite = async (product: string) => {
    if (!project) return;

    message.open({
      key: "fav-sync-loading",
      type: "loading",
      content: t("Removing product"),
      duration: 0,
    });

    try {
      const res = await Axios.post("/api/v2/projects/unfavorite", {
        product,
        project,
      });

      message.open({
        key: "fav-sync-loading",
        type: "info",
        content: t("Product removed from favorites!"),
      });

      if (Array.isArray(res.data?.data?.[0]?.PROJECT_FAVORITES)) {
        // @ts-ignore
        setCustomer({
          ...customer,
          PROJECT_FAVORITES: res.data?.data?.[0]?.PROJECT_FAVORITES,
        });
      }
      onFavRemove();
    } catch (error: any) {
      return message.error(`${t(error.message)}`);
    }
  };

  const handleCopy = async (domain: string) => {
    await navigator.clipboard.writeText(domain);
    message.success("URL copied to clipboard!");
  };

  useEffect(() => {
    setWishlist(getWishlist());
  }, []);

  // Cast ProductsTableColumns to the correct type
  const columns = ProductsTableColumns as TableColumn[];

  // Create table columns
  const tableColumns = columns.map((col) => {
    const columnKey = col.key || col.name;
    
    const column: any = {
      title: (
        <CustomTooltip
          hidden={!!!col.tooltip}
          content={col.tooltip}
          className={col.allow_sort ? "w-full flex justify-end" : ""}
        >
          <button
            className={cn("flex items-center", {
              "w-full flex justify-end": col.key === "PRICE",
            })}
            onClick={() => col?.allow_sort && onSort(columnKey)}
          >
            <span className={!!col.key ? "" : "sr-only"}>
              {t(col.name)}
            </span>
            {col.key === "PRICE" && customer?.CUSTOMER_DISCOUNT > 0 && (
              <span className="ml-1 text-[#34A853]">
                (-{customer?.CUSTOMER_DISCOUNT}%)
              </span>
            )}
            {col?.allow_sort && (
              <div>
                <ChevronUpDownIcon className="h-3 w-4 ml-1" />
              </div>
            )}
          </button>
        </CustomTooltip>
      ),
      key: columnKey,
      width: col.width ?? "auto",
      onHeaderCell: () => ({
        onClick: () => col?.allow_sort && onSort(columnKey),
        className: `w-[20px] rounded-none cursor-pointer ${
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

      const handleRowMouseOver = () => setHoveredId(product.ID);
      const handleRowMouseOut = () => setHoveredId(null);

      switch (columnKey) {
        case "DOMAIN":
          return (
            <div 
              className="flex items-center text-gray-900 dark:text-white cursor-pointer"
              onClick={handleRowClick}
              onMouseOver={handleRowMouseOver}
              onMouseOut={handleRowMouseOut}
            >
              <span className="max-w-[200px] whitespace-nowrap break-words">
                {product.DOMAIN}
              </span>

              {product.LINK_PROFILES?.length ? (
                <CustomPopover
                  placement="top"
                  className="ml-3"
                  overlayClassName="ant-popover-dark"
                  content={
                    <div className="text-center font-thin">
                      {t("The following projects already have a")}
                      <br /> {t("backlink from this publisher:")}
                      <br />
                      <span className="font-bold">
                        {product.LINK_PROFILES.map((i) => i.PROJECT).join(
                          ", "
                        )}
                      </span>
                    </div>
                  }
                >
                  <ExclamationIcon className="h-[16px] w-[16px] min-w-[20px] stroke-red-600" />
                </CustomPopover>
              ) : (
                <></>
              )}

              <div className="ml-3 h-[16px] w-[16px]">
                {hoveredID === product.ID && (
                  <CopyIcon
                    className="h-[16px] w-[16px] stroke-gray-400 hover:stroke-gray-500"
                    onClick={(e: any) => {
                      e.stopPropagation();
                      handleCopy(product.DOMAIN);
                    }}
                  />
                )}
              </div>
            </div>
          );
        
        case "COUNTRY":
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
              {product.COUNTRY ? (
                <img
                  className="h-[18px] min-w-[24px] w-[24px] rounded-[2.5px] border border-[#F2F2F2]"
                  src={`/assets/svg/flags-icons/${Countries?.find(
                    (i) => i.country_name === product.COUNTRY
                  )?.country_code?.toLowerCase()}.svg`}
                  alt={product.COUNTRY}
                />
              ) : (
                " -"
              )}
            </div>
          );
        
        case "RATINGS":
          return (
            <div onClick={handleRowClick} className="cursor-pointer">
              <CustomTooltip
                placement="top"
                content={
                  product.OVERALL_RATING > 0 ? (
                    product.OVERALL_RATING
                  ) : (
                    <div className="text-center">
                      {t("There are no reviews for")}
                      <br /> {t("this publisher")}
                    </div>
                  )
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
            <div onClick={handleRowClick} className="text-right cursor-pointer">
              <div className="pr-[6px]">{product.DR ?? "-"}</div>
            </div>
          );
        
        case "DA":
          return (
            <div onClick={handleRowClick} className="text-right cursor-pointer">
              <div className="pr-[6px]">{product.DA ?? "-"}</div>
            </div>
          );
        
        case "SI":
          return (
            <div onClick={handleRowClick} className="min-w-[80px] text-right cursor-pointer">
              <div className="pr-[6px]">{product.SI ?? "-"}</div>
            </div>
          );
        
        case "RD":
          return (
            <div onClick={handleRowClick} className="min-w-[80px] text-right cursor-pointer">
              <div className="pr-[6px]">
                {product.RD !== null ? formatNumber(product.RD, lang) : "-"}
              </div>
            </div>
          );
        
        case "TRAFFIC":
          return (
            <div onClick={handleRowClick} className="min-w-[118px] text-right cursor-pointer">
              <div className="pr-[6px]">
                {product.TRAFFIC !== null
                  ? formatNumber(+product.TRAFFIC, lang)
                  : "-"}
              </div>
            </div>
          );
        
        case "PRICE":
          return (
            <div onClick={handleRowClick} className="text-right cursor-pointer">
              {isCustomerDiscount(customer, true) ? (
                <div className="flex justify-end pr-[6px]">
                  <span
                    className={cn(
                      "line-through price font-semibold !text-[#34A853]",
                      { hidden: customer?.CUSTOMER_DISCOUNT < 0 }
                    )}
                  >
                    {formatNumber(Math.ceil(+product.PRICE), lang)}€
                  </span>
                  <span className="price font-semibold ml-1.5 text-[#34A853]">
                    {formatNumber(
                      Math.ceil(
                        applyDiscount(
                          +product.PRICE * (1 - product.SALE / 100),
                          customer?.CUSTOMER_DISCOUNT
                        )
                      ),
                      lang
                    )}
                    €
                  </span>
                </div>
              ) : isCustomerDiscount(customer) ? (
                <div className="price pr-[6px] font-semibold !text-[#34A853]">
                  {formatNumber(
                    Math.ceil(
                      applyDiscount(
                        +product.PRICE * (1 - product.SALE / 100),
                        customer?.CUSTOMER_DISCOUNT
                      )
                    ),
                    lang
                  )}
                  €
                </div>
              ) : product.SALE > 0 ? (
                <div className="flex items-center gap-2">
                  <span className="whitespace-nowrap price font-semibold text-[#C34B4B] line-through">
                    {formatNumber(Math.ceil(+product.PRICE), lang)}€
                  </span>
                  <span className="whitespace-nowrap price font-semibold !text-[#34A853]">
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
              ) : (
                <span className="price font-semibold !text-[#34A853]">
                  {formatNumber(
                    Math.ceil(+product.PRICE * (1 - product.SALE / 100)),
                    lang
                  )}
                  €
                </span>
              )}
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
                <span className="absolute text-10 bottom-[5px] font-medium">
                  {
                    cart.ITEMS?.filter((i) => i.PRODUCT_ID === product.ID)
                      .length
                  }
                </span>
                <ShoppingBagIcon className="h-[22px] w-[22px] text-gray-500" />
              </button>

              <FavoriteDropdown
                product={product.DOMAIN}
                buttonClassName="bg-transparent rounded-[8px] hover-white border border-outline-2 hover:bg-[#f5f8fa!important]"
              />

              <Show IF={showFavoriteRemove}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFavorite(product.DOMAIN);
                  }}
                  className="relative hover-white btn pointer h-[38px] w-[38px] rounded-[8px] flex justify-center items-center text-content text-16 font-medium bg-transparent border border-outline-2 hover:bg-[#f5f8fa!important]"
                >
                  <MinusCircleIcon className="h-[22px] w-[22px] text-gray-600" />
                </button>
              </Show>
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
          <CustomTooltip
            hidden={!!!col.tooltip}
            content={col.tooltip}
            className={col.allow_sort ? "w-full flex justify-end" : ""}
          >
            <button
              className={cn("flex items-center", {
                "w-full flex justify-end": col.key === "PRICE",
              })}
            >
              <span className={!!col.key ? "" : "sr-only"}>
                {t(col.name)}
              </span>
              {col.key === "PRICE" && customer?.CUSTOMER_DISCOUNT > 0 && (
                <span className="ml-1 text-[#34A853]">
                  (-{customer?.CUSTOMER_DISCOUNT}%)
                </span>
              )}
              {col?.allow_sort && (
                <div>
                  <ChevronUpDownIcon className="h-3 w-4 ml-1" />
                </div>
              )}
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
              return (
                <Skeleton.Button
                  active
                  className="rounded-[0.5rem!important] h-[32px!important] w-[20px!important] min-w-[20px!important]"
                />
              );
            
            case "SI":
            case "RD":
              return (
                <Skeleton.Button
                  active
                  className="rounded-[0.5rem!important] h-[32px!important] w-[52px!important] min-w-[52px!important]"
                />
              );
            
            case "TRAFFIC":
              return (
                <Skeleton.Button
                  active
                  className="rounded-[0.5rem!important] h-[32px!important] w-[86px!important] min-w-[86px!important]"
                />
              );
            
            case "PRICE":
              return isCustomerDiscount(customer, true) ? (
                <Skeleton.Button
                  active
                  className="rounded-[0.5rem!important] h-[32px!important] w-[118px!important] min-w-[118px!important]"
                />
              ) : (
                <Skeleton.Button
                  active
                  className="rounded-[0.5rem!important] h-[32px!important] w-[52px!important] min-w-[52px!important]"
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
      <div className="px-[15px]">
        <Table<any>
          columns={skeletonColumns}
          data={skeletonData}
          rowKey="key"
          loading={false}
          scrollX={true}
        />
      </div>
    );
  }

  return (
    <div className="px-[15px]">
      <Table<IProduct>
        columns={tableColumns}
        data={products}
        rowKey="ID"
        loading={false}
        scrollX={true}
      />
    </div>
  );
}