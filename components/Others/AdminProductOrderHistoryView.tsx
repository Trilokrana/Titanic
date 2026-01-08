import React, { useEffect, useState } from "react";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import Pagination from "../Customized/Pagination";
import Axios from "@/utils/axios";
import { Empty, message } from "antd";
import Spinner from "@/components/Customized/Spinner";
import moment from "moment";
import { formatMinutesDuration } from "@/utils/functions";
import { cn } from "@/utils/cn";

interface Props {
  domain: string;
}

interface IOrder {
  total_count: number;
  ORDER_ID: string;
  NAME: string;
  CREATED_AT: string;
  FULFILLED_AT: string;
  LAST_ACTIVITY_AT: string;
  DELIVERY_TIME: number;
  SELLING_PRICE: number;
  BUYING_PRICE: number;
  PROFIT: number;
}

const AdminProductOrderHistoryView: React.FC<Props> = ({ domain }) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [orders, setOrders] = useState<IOrder[]>([]);

  // search
  const [search, setSearch] = useState("");

  // pagination
  const pageSize = 10;
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await Axios.post("/api/admin/product-management/get-orders", {
        domain,
        page,
        pageSize,
        search,
      });
      setOrders(res.data.data);
      setPageCount(Math.ceil((res.data.count ?? 0) / pageSize) ?? 0);
    } catch (error: any) {
      return message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
  }, [page]);

  useEffect(() => {
    if (!loading)
      setTimeout(() => {
        setLoading(true);
        setPage(1);
      }, 1000);
  }, [search]);

  useEffect(() => {
    if (loading) {
      fetchData();
    }
  }, [loading]);

  return (
    <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200  shadow-sm ">
      <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
        <div className="flex gap-1 max-md:flex-wrap">
          <div className="flex-1 my-auto text-lg font-semibold leading-7 text-gray-900">
            Order history
          </div>
          <div className="flex gap-3 text-sm leading-5 text-slate-700">
            <div className="text-medium text-gray-900">
              Total: {orders?.[0]?.total_count ?? 0}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="h-[379px] w-full flex justify-center items-center">
          <Spinner />
        </div>
      ) : !orders.length ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <>
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[#475467] border-y">
                <tr>
                  <th scope="col" className="px-6 py-3 font-normal">
                    ID
                  </th>
                  <th scope="col" className="px-6 py-3 font-normal">
                    Updated
                  </th>
                  <th scope="col" className="px-6 py-3 font-normal">
                    Customer
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-normal whitespace-nowrap"
                  >
                    Order date
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-normal whitespace-nowrap"
                  >
                    Delivery date
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-normal whitespace-nowrap"
                  >
                    Del. time
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-normal whitespace-nowrap"
                  >
                    Buying Price
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-normal whitespace-nowrap"
                  >
                    Selling Price
                  </th>
                  <th scope="col" className="px-6 py-3 font-normal">
                    Profit
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, i) => (
                  <tr className="bg-white border-b " key={order?.ORDER_ID}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      #{order?.ORDER_ID}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {order?.LAST_ACTIVITY_AT
                        ? moment(order?.LAST_ACTIVITY_AT).format("DD MMM YY")
                        : " -"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-1">
                        <span>{order?.NAME}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {order?.CREATED_AT
                        ? moment(order?.CREATED_AT).format("DD MMM YY")
                        : " -"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {order?.FULFILLED_AT
                        ? moment(order?.FULFILLED_AT).format("DD MMM YY")
                        : " -"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {order?.DELIVERY_TIME != null
                        ? formatMinutesDuration(+order.DELIVERY_TIME)
                        : " -"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {order?.BUYING_PRICE ? `${order?.BUYING_PRICE} €` : "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {order?.SELLING_PRICE
                        ? `${Number(order?.SELLING_PRICE).toFixed(2)} €`
                        : "-"}{" "}
                    </td>
                    <td
                      className={cn(
                        "px-6 py-4  font-medium whitespace-nowrap",
                        {
                          "text-red-600":
                            order?.PROFIT && Number(order?.PROFIT) < 0,
                          "text-green-600":
                            order?.PROFIT && Number(order?.PROFIT) > 0,
                        }
                      )}
                    >
                      {order?.PROFIT
                        ? `${Number(order?.PROFIT).toFixed(2)} €`
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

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
        </>
      )}
    </div>
  );
};

export default AdminProductOrderHistoryView;
