"use client";

import { Spin } from "antd";
import { useEffect, useState } from "react";

import Pagination from "@/components/Customized/Pagination";
import OrdersFilters from "@/components/Orders/OrdersFilters";
import { IDateRange } from "@/types/filter";
import { IOrdersList } from "@/types/order";
import Axios from "@/utils/axios";
import { formatCommas } from "@/utils/functions";

import { useMessage } from "@/hooks/useMessage";
import { useTranslations, useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";

import NewOrdersTable from "../Tables/NewOrdersTable";
import GenerateProjectReportModal from "../Modals/Others/GenerateProjectReportModal";
import { useRouter } from "@/i18n/routing";

interface OrdersViewProps {
  project?: string;
}

export default function OrdersView({ project = "" }: OrdersViewProps) {
  const t = useTranslations("Orders");
  const router = useRouter();
  const searchParams = useSearchParams();
  const message = useMessage();

  // orders
  const [orders, setOrders] = useState<IOrdersList>([]);
  const [loading, setLoading] = useState(true);

  // search & filters
  const [search, setSearch] = useState("");
  const [productsFilter, setProductsFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [projectFilter, setProjectFilter] = useState<string[]>([]);
  const [dateFilter, setDateFilter] = useState<IDateRange>({} as IDateRange);

  // pagination
  const [pageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  // modals
  const [generateReportOpen, setGenerateReportOpen] = useState(false);

  const handleReset = () => {
    setSearch("");
    setProductsFilter([]);
    setStatusFilter([]);
    setProjectFilter([]);
    setDateFilter({} as IDateRange);
  };

  const toggleGenerateReport = () => setGenerateReportOpen(!generateReportOpen);

  const fetchInitialData = async () => {
    let dataToSend = {
      page,
      pageSize,
      search,
      productsFilter,
      statusFilter,
      projectFilter,
      project,
      dateFilter,
    };

    const searchParam = searchParams.get("search");
    if (searchParam) {
      dataToSend.search = searchParam;
    }

    let { data, error, count } = await Axios.post(
      "/api/v2/orders/get-orders",
      dataToSend,
    ).then((res) => res.data);

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    setCount(count ?? 0);
    setPageCount(Math.ceil((count ?? 0) / pageSize) ?? 0);
    // @ts-ignore
    setOrders(data);
    setLoading(false);
  };

  // useEffect
  // ---------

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
    setLoading(true);
    setPage(1);
  }, [productsFilter, statusFilter, dateFilter, projectFilter]);

  useEffect(() => {
    if (loading) fetchInitialData();
  }, [loading]);

  return (
    <div>
      <div className="p-[24px]">
        <OrdersFilters
          project={project}
          onSearch={setSearch}
          onReset={handleReset}
          onGenerateReport={toggleGenerateReport}
          onProductsFilter={setProductsFilter}
          onStautsFilter={setStatusFilter}
          onProjectFilter={setProjectFilter}
          onDateFilter={setDateFilter}
        />
        <GenerateProjectReportModal
          project={project}
          open={generateReportOpen}
          onCancel={toggleGenerateReport}
        />
      </div>

      <div>
        {loading ? (
          <div className="h-[200px] flex justify-center items-center">
            <Spin />
          </div>
        ) : (
          <div className="relative">
            <div className="absolute w-full z-[2] top-0">
              <hr className="w-full absolute -top-[1px] border-outline-2" />
              <hr className="w-full absolute top-[42px] border-outline-2" />
            </div>
            <NewOrdersTable project={project} orders={orders} />
          </div>
        )}
        {/* <hr /> */}
      </div>

      {orders.length ? (
        <div className="px-7 py-6 flex justify-between items-center">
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
      ) : (
        <></>
      )}
    </div>
  );
}
