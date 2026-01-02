"use client";

import Pagination from "@/components/Customized/Pagination";
import Axios from "@/utils/axios";
import { Empty, message } from "antd";
import clsx from "clsx";
import Spinner from "@/components/Customized/Spinner";
import moment from "moment";
import React, { useEffect, useState } from "react";

type TFeatureRequest = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID: string;
  FEATURE: string;
  REASON: string;
  EXAMPLE: string;
  customers: {
    EMAIL: string;
  };
};

export default function AdminFeatureRequestsPage() {
  const [featureRequests, setFeatureRequests] = useState<TFeatureRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedRowIndex, setExpandedRowIndex] = useState<number | null>(null);

  const [pageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await Axios.post("/api/admin/get-feature-requests", {
        page,
        pageSize,
      });
      setFeatureRequests(res?.data?.data ?? []);
      setCount(res?.data?.count ?? 0);
      setPageCount(res?.data?.count ? Math.ceil(res.data.count / pageSize) : 0);
    } catch (error: any) {
      message.error(error.message);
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
      <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
          <div className="flex gap-1 max-md:flex-wrap">
            <div className="flex-1 flex gap-2 my-auto">
              <div className="text-lg font-semibold leading-7 text-gray-900">
                Feature Requests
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

        {!loading && featureRequests.length > 0 && (
          <>
            <div className="relative overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-[#475467] border-y">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Date
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Customer ID
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Customer Email
                    </th>
                    <th
                      scope="col"
                      className="pl-6 pr-12 py-3 font-normal w-[200px]"
                    >
                      Feature
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal w-[200px]">
                      Reason
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal w-[200px]">
                      Example
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {featureRequests.map((item, i) => (
                    // eslint-disable-next-line react/no-array-index-key
                    <React.Fragment key={i}>
                      <tr
                        className={clsx(
                          "bg-white cursor-pointer hover:bg-gray-50",
                          {
                            "border-b": i !== expandedRowIndex,
                          }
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
                        <td className="px-6 py-4 whitespace-nowrap truncate max-w-[200px]">
                          {item.FEATURE}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap truncate max-w-[200px]">
                          {item.REASON}
                        </td>
                        <td className="px-6 py-4 truncate max-w-[200px]">
                          {item.EXAMPLE}
                        </td>
                      </tr>
                      {expandedRowIndex === i ? (
                        <tr className="bg-white border-b">
                          <td className="px-6 py-4" colSpan={5}>
                            <div className="space-y-2">
                              <div>
                                <div className="font-semibold">Feature:</div>
                                <div> {item.FEATURE}</div>
                              </div>
                              <div>
                                <div className="font-semibold">Reason:</div>
                                <div> {item.REASON}</div>
                              </div>
                              <div>
                                <div className="font-semibold">Example:</div>
                                <div> {item.EXAMPLE}</div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        <></>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-6 pt-6 pb-2 flex justify-end items-center">
              <div className="flex justify-end items-center">
                <Pagination
                  activePage={page}
                  maxPages={pageCount}
                  onPageChange={setPage}
                />
              </div>
            </div>
          </>
        )}

        {!loading && featureRequests.length < 1 && (
          <div className="h-[200px] flex justify-center items-center">
            <Empty />
          </div>
        )}
      </div>
    </>
  );
}
