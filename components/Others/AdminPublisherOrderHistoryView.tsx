import React from "react";
import Input from "../Customized/Input";
import { SearchIcon } from "../Icons";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import Pagination from "../Customized/Pagination";
import { TPublisherOrder } from "@/types/publisher";
import { format, parseISO } from "date-fns";
import Spinner from "@/components/Customized/Spinner";
import { cn } from "@/utils/cn";
import { Link } from "@/i18n/routing";

const AdminPublisherOrderHistoryView = ({
  orders,
  totalOrders,
  totalProfit,
  totalTurnover,
  loading,
  page,
  pageCount,
  setPage,
  onSearch,
}: {
  orders: TPublisherOrder[];
  totalOrders: number;
  totalProfit: number;
  totalTurnover: number;
  loading: boolean;
  page: number;
  pageCount: number;
  setPage: (page: number) => void;
  onSearch: (val: string) => void;
}) => {
  return (
    <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200  shadow-sm ">
      <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
        <div className="flex gap-1 max-md:flex-wrap">
          <div className="flex-1 flex gap-2 my-auto ">
            <div className="text-lg font-semibold leading-7 text-gray-900">
              Order history
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-center self-stretch px-6 py-3 border-t">
        <div className="flex gap-1 justify-between w-full">
          <div className="flex gap-6">
            <div className="flex flex-col justify-center ">
              <div className="text-sm font-medium leading-5 text-gray-400">
                Sales
              </div>
              <div className="mt-1 text-base leading-6 text-gray-900">
                {totalOrders ?? "-"}
              </div>
            </div>
            <div className="flex flex-col justify-center border-l border-gray-300 px-1.5 border-solid">
              <div className="text-sm font-medium leading-5 text-gray-400">
                Total turnover
              </div>
              <div className="mt-1 text-slate-600">
                {Math.round(totalTurnover ?? 0)} €
              </div>
            </div>
            <div className="flex flex-col justify-center border-l border-gray-300 px-1.5 border-solid">
              <div className="text-sm font-medium leading-5 text-gray-400">
                Total profit
              </div>
              <div className="mt-1 text-slate-600">{Math.round(totalProfit ?? 0)} €</div>
            </div>
          </div>
          <div className="flex">
            <Input
              allowClear
              $height="40px"
              placeholder="Search"
              onChange={(e) => onSearch(e.target.value)}
              className="w-[210px] px-[16px]"
              prefix={<SearchIcon className="h-[20px] w-[20px]" />}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex p-6 justify-center items-center w-full h-[400px]">
          <Spinner />
        </div>
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[#475467] border-y">
              <tr>
                <th scope="col" className="px-6 py-3 font-normal w-[360px]">
                  Domain
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-left">
                  ID
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-center">
                  Order Date
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-center">
                  Delivery Date
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-left">
                  Cost
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-right">
                  Extra
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-right">
                  Profit
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-right">
                  Profit + Extra
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((item) => (
                <tr key={item.ID} className="bg-white border-b ">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-1.5">
                      <Link
                        href={`/admin/orders?search=${item.ID}`}
                        passHref
                        target="_blank"
                      >
                        <div className="hover:text-blue-600">
                          {" "}
                          {item.PRODUCT}
                        </div>
                      </Link>
                    </div>
                  </td>
                  <td className="px-6 py-4 w-[70px] text-left whitespace-nowrap">
                    {item.ID}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {format(parseISO(item.CREATED_AT), "d. MMM yy")}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {item?.FULFILLED_AT
                      ? format(parseISO(item?.FULFILLED_AT), "d. MMM yy")
                      : "-"}
                  </td>
                  <td className="px-6 py-4 text-left">
                    {item.EK ? item.EK + " €" : "-"}
                  </td>
                  <td
                    className={cn("px-6 py-4 text-right", {
                      "text-green-500":
                        item.EXTRAS_PRICE && +item.EXTRAS_PRICE > 0,
                    })}
                  >
                    {item.EXTRAS_PRICE ? item.EXTRAS_PRICE + " €" : "-"}
                  </td>
                  <td
                    className={cn("px-6 py-4 text-right", {
                      "text-red-500": item.PROFIT && +item.PROFIT < 0,
                      "text-green-500": item.PROFIT && +item.PROFIT > 0,
                    })}
                  >
                    {item.PROFIT ? item.PROFIT + " €" : "-"}
                  </td>
                  <td
                    className={cn("px-6 py-4 text-right", {
                      "text-red-500": item.PROFIT && +item.PROFIT < 0,
                      "text-green-500": item.PROFIT && +item.PROFIT > 0,
                    })}
                  >
                    {item.PROFIT
                      ? item.EXTRAS_PRICE
                        ? +item.EXTRAS_PRICE + +item.PROFIT + " €"
                        : +item.PROFIT + " €"
                      : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --> Pagination */}
      <div className="px-6 pt-6 pb-2 flex justify-end items-center">
        <div className="flex justify-end items-center">
          <Pagination
            activePage={page}
            maxPages={pageCount}
            onPageChange={setPage}
          />
        </div>
      </div>
      {/* <-- Pagination */}
    </div>
  );
};

export default AdminPublisherOrderHistoryView;
