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
import { Table } from "flowbite-react";
import { Link } from "@/i18n/routing";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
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
import moment from "moment";
import CompetitorsPopup from "../Others/CompetitorsPopup";
import IUProtected from "../Others/IUProtected";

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

  return (
    <div className="px-[15px] overflow-y-hidden overflow-x-scroll">
      <Table>
        <colgroup>
          {AdminProductsTableColumns.map((col, index) => (
            <col key={index} style={{ width: col.width ?? "auto" }} />
          ))}
        </colgroup>

        <TableHead className="bg-white divide-y static">
          {AdminProductsTableColumns.map((col, index) => (
            <HeadCell
              key={index}
              onClick={handleSortClick(col.key ?? col.name, !!col?.allow_sort)}
              className={`w-[20px] rounded-none cursor-pointer ${
                activeSortColumn === col.key ? "bg-secondary" : "bg-white"
              }`}
            >
              <CustomTooltip hidden={!!!col.tooltip} content={col.tooltip}>
                <button className="flex items-center">
                  <span className={!!col.key ? "" : "sr-only"}>{col.name}</span>
                  {col?.allow_sort && (
                    <div>
                      <ChevronUpDownIcon className="h-3 w-4 ml-1" />
                    </div>
                  )}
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
              onClick={() => openInNewTab("http://" + product.DOMAIN)}
            >
              <TableCell className="whitespace-nowrap flex items-center  text-gray-900 dark:text-white">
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
                >
                  <span className="max-w-[300px] whitespace-pre-wrap break-words">
                    {product.DOMAIN}
                  </span>
                </Link>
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
              <TableCell>{product.TF ?? "-"}</TableCell>
              <TableCell>
                {product.TRAFFIC ? format(+product.TRAFFIC, true) : "-"}
              </TableCell>
              <TableCell>
                <CompetitorsPopup
                  placement="left"
                  btnText="VIEW"
                  domain={product.DOMAIN}
                />
              </TableCell>
              <TableCell>
                <span className="price font-semibold text-[#6b7280]">
                  {format(Math.ceil(+product.PRICE))} €
                </span>
              </TableCell>
              <TableCell>
                <span className="price font-semibold text-[#6b7280]">
                  {product.EXPLICIT_PRICE
                    ? format(Math.ceil(+product.EXPLICIT_PRICE)) + " €"
                    : "-"}
                </span>
              </TableCell>
              <TableCell>
                <span className="price font-semibold whitespace-nowrap text-[#6b7280]">
                  {product.EK ? `${format(Math.ceil(+product.EK))} €` : " -"}
                </span>
              </TableCell>
              <TableCell>
                <span className="price font-semibold whitespace-nowrap text-[#6b7280]">
                  {product.EK
                    ? `${format(
                        Math.ceil(+(product.PRICE - (product.EK ?? 0)))
                      )} €`
                    : " -"}
                </span>
              </TableCell>
              <TableCell>
                <span className="price font-semibold whitespace-nowrap text-[#6b7280]">
                  {product.EK
                    ? `${Math.round(
                        (+(product.PRICE - (product.EK ?? 0)) / product.PRICE) *
                          100
                      )}%`
                    : " -"}
                </span>
              </TableCell>
              <TableCell>
                <span className="whitespace-nowrap">
                  {product.CREATED_AT
                    ? moment(product.CREATED_AT).format("DD.MM.YYYY")
                    : "-"}
                </span>
              </TableCell>
              <TableCell>
                <span className="whitespace-nowrap">
                  {product.PUBLISHER_EMAIL ?? " - "}
                </span>
              </TableCell>
              <TableCell>
                <span className="whitespace-nowrap">
                  {product.LATEST_LOG?.CREATED_AT
                    ? moment(product.LATEST_LOG?.CREATED_AT).format(
                        "DD.MM.YYYY"
                      )
                    : "-"}
                </span>
              </TableCell>
              <TableCell>
                <span className="whitespace-nowrap">
                  {product.LATEST_LOG?.CHANGED_COLUMN
                    ? product.LATEST_LOG?.CHANGED_COLUMN
                    : "-"}
                </span>
              </TableCell>
              <TableCell>
                <span className="whitespace-nowrap">
                  {product.LATEST_LOG?.PREVIOUS_VALUE
                    ? product.LATEST_LOG?.PREVIOUS_VALUE
                    : "-"}
                </span>
              </TableCell>
              <TableCell>
                <span className="whitespace-nowrap">
                  {product.LATEST_LOG?.NEW_VALUE
                    ? product.LATEST_LOG?.NEW_VALUE
                    : "-"}
                </span>
              </TableCell>
              <TableCell>
                <span className="whitespace-nowrap">
                  {product.BATCH_UPLOAD?.toString()}
                </span>
              </TableCell>

              <TableCell>
                <span className="whitespace-nowrap">
                  {product.orders?.[0].count}
                </span>
              </TableCell>

              <TableCell>
                <span className="whitespace-nowrap">{product.SALE}</span>
              </TableCell>
              <TableCell>
                <span className="whitespace-nowrap">
                  {product.EXPLICIT_SALE ?? "-"}
                </span>
              </TableCell>
              <IUProtected permissions={["PRODUCTS-ALL-manage"]}>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end items-center gap-5">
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
                </TableCell>
              </IUProtected>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
