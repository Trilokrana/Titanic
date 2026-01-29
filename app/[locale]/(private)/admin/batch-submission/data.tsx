"use client";

import Spinner from "@/components/Customized/Spinner";
import React, { useEffect, useState } from "react";
import Pagination from "@/components/Customized/Pagination";
import { CheckPlainIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { Button, Empty, message, Tooltip } from "antd";
import clsx from "clsx";
import moment from "moment";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import IUProtected from "@/components/Others/IUProtected";

type TypeDomainSubmission = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID: string;
  CSV_FILE_NAME: string;
  FNAME: string;
  LNAME: string;
  EMAIL: string;
  PHONE: string;
  SEEN_AT: string;
  customers: {
    EMAIL: string;
  };
};

export default function AdminBatchSubmissionPage() {
  const t = useTranslations("AdminBatchSubmission");
  const searchParams = useSearchParams();

  const [batchList, setBatchList] = useState<TypeDomainSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingID, setLoadingID] = useState<string | null>(null);
  const [expandedRowIndex, setExpandedRowIndex] = useState<number | null>(null);

  const [search, setSearch] = useState("");

  const [pageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const fetchData = async () => {
    let dataToSend: any = {
      page,
      pageSize,
      search,
    };

    const searchQuery = searchParams.get("search");
    if (searchQuery) {
      dataToSend.search = searchQuery;
    }
    try {
      setLoading(true);
      const res = await Axios.post(
        "/api/admin/general/get-batch-submission",
        dataToSend,
      );
      setBatchList(res?.data?.data || []);
      const total = res?.data?.count || 0;
      setCount(total);
      setPageCount(total ? Math.ceil(total / pageSize) : 0);
    } catch (error: any) {
      message.error(error?.message || t("loadError"));
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (ID: string) => {
    try {
      setLoadingID(ID);
      const res = await Axios.post(
        "/api/admin/general/update-batch-submission",
        {
          ID,
        },
      );
      const idx = batchList.findIndex(
        (item) => item.ID === res.data?.data?.[0]?.ID,
      );
      if (idx !== -1) {
        const updatedList = [...batchList];
        updatedList[idx] = res.data?.data[0];
        setBatchList(updatedList);
      }
    } catch (error: any) {
      message.error(error?.message || t("updateError"));
    } finally {
      setLoadingID(null);
    }
  };

  const getCsvPublicUrl = (filename: string) => {
    const publicUrl = supabase.storage
      .from("portfolio")
      .getPublicUrl(`batches/${filename}`);

    return publicUrl ? publicUrl.data?.publicUrl : "";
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

        {!loading && batchList?.length > 0 && (
          <>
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
                      className="pl-6 pr-12 py-3 font-normal w-[200px]"
                    >
                      {t("tableCsv")}
                    </th>
                    <th
                      scope="col"
                      className="pl-6 pr-6 text-right py-3 font-normal w-[200px]"
                    >
                      {t("tableMarkAsRead")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {batchList.map((item, i) => (
                    <React.Fragment key={item.ID}>
                      <tr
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
                        <td className="px-6 py-4 whitespace-nowrap truncate max-w-[200px]">
                          <a
                            className="text-blue-500 cursor-pointer"
                            href={getCsvPublicUrl(item.CSV_FILE_NAME)}
                            target="_blank"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            rel="noreferrer"
                          >
                            {t("downloadCsv")}
                          </a>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap truncate max-w-[200px] flex justify-end">
                          {item.SEEN_AT ? (
                            <div className="pr-1">
                              <CheckPlainIcon className="w-[14px] !stroke-gray-500" />
                            </div>
                          ) : (
                            <IUProtected
                              permissions={["SUBMISSIONS-ALL-manage"]}
                              fallback={
                                <Tooltip title="You don’t have permission to mark this as read">
                                  <Button
                                    disabled
                                    icon={
                                      <CheckPlainIcon className="w-[14px] !stroke-gray-400" />
                                    }
                                    size="small"
                                    shape="circle"
                                  />
                                </Tooltip>
                              }
                            >
                              <Button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkAsRead(item.ID);
                                }}
                                icon={
                                  <CheckPlainIcon className="w-[14px] !stroke-[#369F17]" />
                                }
                                size="small"
                                shape="circle"
                                loading={loadingID === item.ID}
                              />
                            </IUProtected>
                          )}
                        </td>
                      </tr>
                      {expandedRowIndex === i ? (
                        <tr className="bg-white border-b">
                          <td className="px-6 py-4" colSpan={5}>
                            <div className="grid grid-cols-3 gap-4">
                              <div className="space-y-2 bg-gray-50 p-4 rounded-lg">
                                <div className="font-semibold text-16 pb-4">
                                  {t("publisherContactTitle")}
                                </div>
                                <div className="flex justify-between">
                                  <div>{t("fullNameLabel")}</div>
                                  <div> {item.FNAME + " " + item.LNAME}</div>
                                </div>
                                <div className="flex justify-between">
                                  <div>{t("emailLabel")}</div>
                                  <div> {item.EMAIL}</div>
                                </div>
                                <div className="flex justify-between">
                                  <div>{t("phoneLabel")}</div>
                                  <div> {item.PHONE}</div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : null}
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

        {!loading && batchList?.length < 1 && (
          <div className="h-[200px] flex justify-center items-center">
            <Empty description={t("emptyState")} />
          </div>
        )}
      </div>
    </>
  );
}

