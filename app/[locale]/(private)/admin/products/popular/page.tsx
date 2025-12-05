"use client";

import BasicMeta from "@/components/Others/BasicMeta";
import Show from "@/components/Others/Show";
import Axios from "@/utils/axios";
import { Button, DatePicker, Spin } from "antd";
import clsx from "clsx";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";

const { RangePicker } = DatePicker;

type TProducts = {
  PRODUCT: string;
  PRICE: number;
  ORDERS_COUNT: number;
  PUBLISHERS: string[];
};

export default function AdminPopularProductsPage() {
  const t = useTranslations("AdminPopularProducts");
  const message = useMessage();

  const [fetching, setFetching] = useState(false);
  const [products, setProducts] = useState<TProducts[]>([]);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);

  const handleExport = () => {
    if (!products.length) {
      message.warning(t("noDataWarning"));
      return;
    }
    const headers = ["Domain", "Publishers", "Price", "Orders"];
    const rows = products.map((item) => [
      `"${item.PRODUCT.replace(/"/g, '""')}"`,
      `"${item.PUBLISHERS?.join(", ")}"`,
      item.PRICE,
      item.ORDERS_COUNT,
    ]);
    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.join(",")),
    ].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "popular_domains.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    message.success(t("downloadSuccess"));
  };

  const fetchData = async () => {
    try {
      setFetching(true);
      const { data } = await Axios.post(
        `/api/admin/analytics/get-popular-products`,
        {
          startDate: dateRange?.[0] ?? null,
          endDate: dateRange?.[1] ?? null,
        },
      );
      setProducts(data.products);
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.log(error.message);
      message.error(error.message);
    } finally {
      setFetching(false);
    }
  };

  const disableFutureDates = (current: any) => {
    const minDate = moment("2023-07-04");
    return current && (current > moment().endOf("day") || current < minDate);
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <BasicMeta title={t("metaTitle")} />

      <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex justify-between px-6 pt-6 pb-3 w-full whitespace-nowrap">
          <div className="text-lg font-semibold leading-7 text-gray-900">
            {t("title")}
          </div>
          <div className="flex gap-2">
            <RangePicker
              allowEmpty
              classNames={{
                popup: {
                  root: "!opacity-100 bg-background",
                },
              }}
              style={{ width: "100%" }}
              onChange={(dates, dateStrings) => {
                setDateRange(dateStrings as [string, string]);
              }}
              disabled={fetching}
              disabledDate={disableFutureDates}
            />
            <Button onClick={fetchData}>{t("fetch")}</Button>
            <Button onClick={handleExport}>{t("download")}</Button>
          </div>
        </div>
        <Show IF={fetching}>
          <div className="flex items-center justify-center h-[400px]">
            <Spin />
          </div>
        </Show>
        <Show IF={!fetching}>
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-[#475467] border-y">
                <tr>
                  <th
                    scope="col"
                    className="pl-6 pr-12 py-3 font-normal w-[50px]"
                  >
                    #
                  </th>
                  <th
                    scope="col"
                    className="pl-6 pr-12 py-3 font-normal w-[100px]"
                  >
                    {t("columns.domain")}
                  </th>
                  <th
                    scope="col"
                    className="pl-6 pr-12 py-3 font-normal w-[200px]"
                  >
                    {t("columns.publishers")}
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-normal w-[50px] text-right"
                  >
                    {t("columns.price")}
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 font-normal w-[50px] text-right"
                  >
                    {t("columns.orders")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((item, i) => (
                  <tr
                    key={item.PRODUCT}
                    className={clsx("bg-white hover:bg-gray-50 border-b")}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">#{i + 1}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {item.PRODUCT}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {item.PUBLISHERS?.join(", ")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {item.PRICE}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {item.ORDERS_COUNT}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Show>

        <div className="h-[50px]"></div>
      </div>
    </>
  );
}
