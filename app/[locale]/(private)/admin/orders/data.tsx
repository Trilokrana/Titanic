"use client";

import { Card } from "antd";
import Spinner from "@/components/Customized/Spinner";
import { useEffect, useState } from "react";

import Pagination from "@/components/Customized/Pagination";
import AdminOrdersFilters from "@/components/Orders/AdminOrdersFilters";
import AdminOrdersTable from "@/components/Tables/AdminOrdersTable";
import { IOrder } from "@/types/order";
import Axios from "@/utils/axios";
import { formatCommas } from "@/utils/functions";
import { useMessage } from "@/hooks/useMessage";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

export default function AdminOrdersPage() {
  const t = useTranslations("AdminOrders");
  const searchParams = useSearchParams();
  const message = useMessage();

  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [pageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const handleReset = () => {
    setSearch("");
  };

  const handleOrderUpdate = (order: IOrder) => {
    setOrders((curr) => {
      let _index = curr.findIndex((o) => o.ID === order.ID);
      if (_index >= 0) {
        curr[_index] = { ...order };
      }
      return [...curr];
    });
  };

  const fetchInitialData = async () => {
    try {
      let dataToSend: any = {
        page,
        pageSize,
        search,
      };

      const querySearch = searchParams.get("search");
      if (querySearch) {
        dataToSend.search = querySearch;
      }

      const {
        data,
        error,
        count: total,
      } = await Axios.post("/api/admin/general/get-orders", dataToSend).then(
        (res) => res.data
      );

      if (error) {
        // eslint-disable-next-line no-console
        console.log(error);
        setLoading(false);
        return message.error(error.message);
      }

      setCount(total ?? 0);
      setPageCount(Math.ceil((total ?? 0) / pageSize) ?? 0);
      setOrders(data as IOrder[]);
      setLoading(false);
    } catch (err: any) {
      message.error(err?.message || t("errors.fetchFailed"));
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
  }, [page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setLoading(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (loading) fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  return (
    <div>
      <div className="text-content text-22 xl:text-24 font-medium leading-[38px]">
        {t("title")}
      </div>

      <Card
        styles={{
          body: {
            padding: 0,
            paddingBottom: 20,
          },
        }}
        className="mt-5 shadow-none p-0 dark:bg-white"
      >
        <div className="p-6">
          <AdminOrdersFilters onSearch={setSearch} onReset={handleReset} />
        </div>

        <div>
          {loading ? (
            <div className="h-[200px] flex justify-center items-center">
              <Spinner />
            </div>
          ) : (
            <div className="relative">
              <div className="absolute w-full z-2 top-0">
                <hr className="w-full absolute -top-px border-gray-100" />
                <hr className="w-full absolute top-[34px] border-gray-100" />
              </div>
              <AdminOrdersTable
                orders={orders}
                onOrderUpdate={handleOrderUpdate}
                onStatusChange={() => fetchInitialData()}
                onCustomize={() => {}}
              />
            </div>
          )}
          <hr />
        </div>

        {orders.length ? (
          <div className="px-6 pt-6 pb-2 flex justify-between items-center">
            <span>
              {count < pageSize ? count : pageSize} {t("of")}{" "}
              {formatCommas(count)}
            </span>

            <div className="flex justify-end items-center">
              <Pagination
                activePage={page}
                maxPages={pageCount}
                onPageChange={setPage}
              />
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
