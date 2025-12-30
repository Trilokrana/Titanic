import {
  CheckSquareIcon,
  CloseSquareIcon,
  CouponIcon,
  EuroCircleIcon,
  RatingsIcon,
  SettingsIcon,
} from "@/components/Icons";
import { AdminProductsTableColumns } from "@/data/columns";
import { IProduct } from "@/types/product";
import {
  addToWishList,
  getWishlist,
  removeFromWishList,
} from "@/utils/wishlist";
import { ChevronUpDownIcon } from "@heroicons/react/20/solid";
import { Link } from "@/i18n/routing";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { FlagIcon } from "../Customized/Illustrations";
import Ratings from "../Customized/Ratings";
import CustomTooltip from "../Customized/Tooltip";
import moment from "moment";
import CompetitorsPopup from "../Others/CompetitorsPopup";
import IUProtected from "../Others/IUProtected";
import Table from "@/components/Customized/Table";

const format = (amount: number, addThreeZero?: boolean) => {
  let str = amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return str;
};

interface AdminProductsTableProps {
  products: IProduct[];
  activeSortColumn: string;
  onSetting: (product: IProduct) => void;
  onRatings: (product: IProduct) => void;
  onSort: (col: string) => void;
  onBuyingPriceUpdateClick: (product: IProduct) => void;
}

// Define the column interface based on what AdminProductsTableColumns contains
interface TableColumn {
  name: string;
  key?: string;
  width?: string;
  allow_sort?: boolean;
  tooltip?: string;
}

export default function AdminProductsTable({
  products,
  activeSortColumn,
  onSort,
  onSetting,
  onRatings,
  onBuyingPriceUpdateClick,
}: AdminProductsTableProps) {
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

  const openInNewTab = (url: string) => {
    let a = document.createElement("a");
    a.setAttribute("href", url);
    a.setAttribute("target", "_blank");
    a.click();
  };

  useEffect(() => {
    setWishlist(getWishlist());
  }, []);

  // Cast AdminProductsTableColumns to the correct type
  const columns = AdminProductsTableColumns as TableColumn[];

  // Create table columns from AdminProductsTableColumns
  const tableColumns = columns.map((col) => {
    const columnKey = col.key || col.name;
    
    const column: any = {
      title: (
        <CustomTooltip hidden={!!!col.tooltip} content={col.tooltip}>
          <button 
            className="flex items-center"
            onClick={() => col?.allow_sort && onSort(columnKey)}
          >
            <span className={!!col.key ? "" : "sr-only"}>{col.name}</span>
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
        className: `rounded-none cursor-pointer ${
          activeSortColumn === columnKey ? "bg-secondary" : "bg-white"
        }`,
      }),
    };

    // Add render function based on column key
    column.render = (_: any, product: IProduct) => {
      const handleCellClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        openInNewTab("http://" + product.DOMAIN);
      };

      switch (columnKey) {
        case "DOMAIN":
          return (
            <div 
              className="whitespace-nowrap flex items-center text-gray-900 dark:text-white cursor-pointer"
              onClick={handleCellClick}
            >
              <button className="btn mr-3 h-[38px] w-[38px] min-w-[38px] rounded-lg bg-secondary hover:bg-[#DDF] flex justify-center items-center">
                {!product.AVAILABLE ? (
                  <CloseSquareIcon className="h-6 w-6" />
                ) : product.SALE > 0 ? (
                  <CouponIcon className="h-6 w-6" />
                ) : (
                  <CheckSquareIcon className="h-6 w-6" />
                )}
              </button>
              <Link
                target="_blank"
                href={"http://" + product.DOMAIN}
                className="flex items-center"
                onClick={(e) => e.stopPropagation()}
                rel="noopener noreferrer"
              >
                <span className="max-w-[300px] whitespace-pre-wrap break-words">
                  {product.DOMAIN}
                </span>
              </Link>
            </div>
          );
        
        case "COUNTRY":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <FlagIcon />
            </div>
          );
        
        case "RATINGS":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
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
            <div onClick={handleCellClick} className="cursor-pointer">
              <span>{product.DR ?? "-"}</span>
            </div>
          );
        
        case "DA":
          return (
            <div onClick={handleCellClick} className="w-[20px] cursor-pointer">
              <span>{product.DA ?? "-"}</span>
            </div>
          );
        
        case "SI":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span>{product.SI ?? "-"}</span>
            </div>
          );
        
        case "TF":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span>{product.TF ?? "-"}</span>
            </div>
          );
        
        case "TRAFFIC":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span>
                {product.TRAFFIC ? format(+product.TRAFFIC, true) : "-"}
              </span>
            </div>
          );
        
        case "COMPETITORS":
          return (
            <div onClick={(e) => e.stopPropagation()}>
              <CompetitorsPopup
                placement="left"
                btnText="VIEW"
                domain={product.DOMAIN}
              />
            </div>
          );
        
        case "PRICE":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="price font-semibold text-[#6b7280]">
                {format(Math.ceil(+product.PRICE))} €
              </span>
            </div>
          );
        
        case "EXPLICIT_PRICE":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="price font-semibold text-[#6b7280]">
                {product.EXPLICIT_PRICE
                  ? format(Math.ceil(+product.EXPLICIT_PRICE)) + " €"
                  : "-"}
              </span>
            </div>
          );
        
        case "EK":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="price font-semibold whitespace-nowrap text-[#6b7280]">
                {product.EK ? `${format(Math.ceil(+product.EK))} €` : " -"}
              </span>
            </div>
          );
        
        case "MARGIN_EURO":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="price font-semibold whitespace-nowrap text-[#6b7280]">
                {product.EK
                  ? `${format(
                      Math.ceil(+(product.PRICE - (product.EK ?? 0)))
                    )} €`
                  : " -"}
            </span>
            </div>
          );
        
        case "MARGIN_PERCENT":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="price font-semibold whitespace-nowrap text-[#6b7280]">
                {product.EK
                  ? `${Math.round(
                      (+(product.PRICE - (product.EK ?? 0)) / product.PRICE) *
                        100
                    )}%`
                  : " -"}
              </span>
            </div>
          );
        
        case "CREATED_AT":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="whitespace-nowrap">
                {product.CREATED_AT
                  ? moment(product.CREATED_AT).format("DD.MM.YYYY")
                  : "-"}
              </span>
            </div>
          );
        
        case "PUBLISHER_EMAIL":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="whitespace-nowrap">
                {product.PUBLISHER_EMAIL ?? " - "}
              </span>
            </div>
          );
        
        case "LATEST_LOG_AT":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="whitespace-nowrap">
                {product.LATEST_LOG?.CREATED_AT
                  ? moment(product.LATEST_LOG?.CREATED_AT).format("DD.MM.YYYY")
                  : "-"}
              </span>
            </div>
          );
        
        case "LATEST_LOG_COLUMN":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="whitespace-nowrap">
                {product.LATEST_LOG?.CHANGED_COLUMN
                  ? product.LATEST_LOG?.CHANGED_COLUMN
                  : "-"}
              </span>
            </div>
          );
        
        case "LATEST_LOG_PREVIOUS":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="whitespace-nowrap">
                {product.LATEST_LOG?.PREVIOUS_VALUE
                  ? product.LATEST_LOG?.PREVIOUS_VALUE
                  : "-"}
              </span>
            </div>
          );
        
        case "LATEST_LOG_NEW":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="whitespace-nowrap">
                {product.LATEST_LOG?.NEW_VALUE
                  ? product.LATEST_LOG?.NEW_VALUE
                  : "-"}
              </span>
            </div>
          );
        
        case "BATCH_UPLOAD":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="whitespace-nowrap">
                {product.BATCH_UPLOAD?.toString()}
              </span>
            </div>
          );
        
        case "ORDER_COUNT":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="whitespace-nowrap">
                {product.orders?.[0]?.count}
              </span>
            </div>
          );
        
        case "SALE":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="whitespace-nowrap">{product.SALE}</span>
            </div>
          );
        
        case "EXPLICIT_SALE":
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span className="whitespace-nowrap">
                {product.EXPLICIT_SALE ?? "-"}
              </span>
            </div>
          );
        
        case "ACTIONS":
          return (
            <IUProtected permissions={["PRODUCTS-ALL-manage"]}>
              <div 
                className="flex justify-end items-center gap-5"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onBuyingPriceUpdateClick(product);
                  }}
                  className="btn pointer h-[38px] w-[38px] rounded-lg flex justify-center items-center text-content text-16 font-medium bg-secondary"
                >
                  <EuroCircleIcon className="h-[22px] w-[22px] stroke-gray-500" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSetting(product);
                  }}
                  className="btn pointer h-[38px] w-[38px] rounded-lg flex justify-center items-center text-content text-16 font-medium bg-secondary"
                >
                  <SettingsIcon className="h-[22px] w-[22px] stroke-gray-500" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRatings(product);
                  }}
                  className="btn pointer h-[38px] w-[38px] rounded-lg flex justify-center items-center text-content text-16 font-medium bg-secondary"
                >
                  <RatingsIcon className="h-[22px] w-[22px] stroke-gray-500" />
                </button>
              </div>
            </IUProtected>
          );
        
        default:
          return (
            <div onClick={handleCellClick} className="cursor-pointer">
              <span>-</span>
            </div>
          );
      }
    };

    return column;
  });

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