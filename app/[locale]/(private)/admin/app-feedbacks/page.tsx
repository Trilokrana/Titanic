"use client";

import { Spinner } from "flowbite-react";
import { Fragment, useEffect, useState } from "react";
import Pagination from "@/components/Customized/Pagination";
import BasicMeta from "@/components/Others/BasicMeta";
import Axios from "@/utils/axios";
import { Empty, message } from "antd";
import moment from "moment";
import clsx from "clsx";
import { useTranslations } from "next-intl";

type Feedback = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID: string;
  RATING: number;
  FEEDBACK: string;
  customers: {
    EMAIL: string;
  };
};

export default function AdminAppFeedbacksPage() {
  const t = useTranslations("AdminAppFeedbacks");

  // feedbacks
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedRowIndex, setExpandedRowIndex] = useState<number | null>(null);

  // search & filters
  const [search] = useState("");

  // pagination
  const [pageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const fetchData = async () => {
    const dataToSend = {
      page,
      pageSize,
      search,
    };

    try {
      setLoading(true);
      const res = await Axios.post(
        "/api/admin/general/get-feedbacks",
        dataToSend,
      );
      setFeedbacks(res?.data?.data || []);
      const total = res?.data?.count || 0;
      setCount(total);
      setPageCount(total ? Math.ceil(total / pageSize) : 0);
    } catch (error: any) {
      message.error(error?.message || t("loadError"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <>
      <BasicMeta title={t("metaTitle")} />

      <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
          <div className="flex gap-1 max-md:flex-wrap">
            <div className="flex-1 flex gap-2 my-auto">
              <div className="text-lg font-semibold leading-7 text-gray-900">
                {t("title")}
              </div>
              <div className="flex items-center">
                <div className="justify-center px-2 text-xs font-medium leading-5 text-center text-indigo-600 bg-purple-50 rounded-2xl border border-purple-200 border-solid mix-blend-multiply">
                  {count}
                </div>
              </div>
            </div>
          </div>
        </div>

        {loading && (
          <div className="h-[200px] flex justify-center items-center">
            <Spinner />
          </div>
        )}

        {!loading && feedbacks?.length > 0 && (
          <>
            {/* Table starts */}
            <div className="relative overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-[#475467] border-y">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-normal">
                      {t("tableDate")}
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      {t("tableCustomerId")}
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      {t("tableCustomerEmail")}
                    </th>
                    <th
                      scope="col"
                      className="pl-6 pr-12 py-3 font-normal text-right"
                    >
                      {t("tableRating")}
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal w-[400px]">
                      {t("tableFeedback")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {feedbacks.map((item, i) => (
                    <Fragment key={item.ID}>
                      <tr
                        key={item.ID}
                        className={clsx(
                          "bg-white cursor-pointer hover:bg-gray-50",
                          {
                            "border-b": i !== expandedRowIndex,
                          },
                        )}
                        onClick={() =>
                          expandedRowIndex !== i
                            ? setExpandedRowIndex(i)
                            : setExpandedRowIndex(null)
                        }
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          {moment(item.CREATED_AT).format("dddd, DD.MM.YYYY")}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.CUSTOMER_ID}
                        </td>
                        <td className="px-6 py-4">{item.customers?.EMAIL}</td>
                        <td
                          className={clsx("pl-6 pr-12 py-4 text-right", {
                            "text-green-600": item.RATING > 6,
                            "text-yellow-400":
                              item.RATING > 3 && item.RATING < 7,
                            "text-red-600": item.RATING < 4,
                          })}
                        >
                          {item.RATING}
                        </td>
                        <td className="px-6 py-4 truncate max-w-[400px]">
                          {item.FEEDBACK}
                        </td>
                      </tr>
                      {expandedRowIndex === i ? (
                        <tr className="bg-white border-b">
                          <td className="px-6 py-4" colSpan={5}>
                            {item.FEEDBACK}
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Table ends */}

            {/* Pagination starts */}
            <div className="px-6 pt-6 pb-2 flex justify-end items-center">
              <div className="flex justify-end items-center">
                <Pagination
                  activePage={page}
                  maxPages={pageCount}
                  onPageChange={setPage}
                />
              </div>
            </div>
            {/* Pagination ends*/}
          </>
        )}

        {!loading && feedbacks?.length < 1 && (
          <div className="h-[200px] flex justify-center items-center">
            <Empty description={t("emptyState")} />
          </div>
        )}
      </div>
    </>
  );
}
