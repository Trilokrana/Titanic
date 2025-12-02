"use client";

import Pagination from "@/components/Customized/Pagination";
import Button from "@/components/Customized/Button";
import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { TrashIcon } from "@/components/Icons";
import Axios from "@/utils/axios";
import { Empty, Modal, message } from "antd";
import clsx from "clsx";
import { Spinner } from "flowbite-react";
import moment from "moment";
import { useEffect, useState } from "react";

type TDomainRequest = {
  ID: string;
  CREATED_AT: string;
  CUSTOMER_ID: string;
  URL: string;
  NOTIFY: boolean;
  customers: {
    EMAIL: string;
  };
};

export default function AdminDomainRequestsPage() {
  const [domainRequests, setDomainRequests] = useState<TDomainRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [pageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await Axios.post("/api/admin/get-domain-requests", {
        page,
        pageSize,
      });

      setDomainRequests(res?.data?.data ?? []);
      setCount(res?.data?.count ?? 0);
      setPageCount(
        res?.data?.count ? Math.ceil(res.data.count / pageSize) : 0,
      );
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: "Confirm Delete",
      content: "Are you sure you want to delete this request?",
      okType: "danger",
      okText: "Delete",
      onOk: async () => {
        try {
          await Axios.post("/api/admin/delete-domain-requests", { id });
          fetchData();
        } catch (error: any) {
          message.error(error.message);
        }
      },
    });
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loading) {
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <AdminPageLayout>
      <BasicMeta title="Domain Requests" />

      <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
          <div className="flex gap-1 max-md:flex-wrap">
            <div className="flex-1 flex gap-2 my-auto">
              <div className="text-lg font-semibold leading-7 text-gray-900">
                Domain Requests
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

        {!loading && domainRequests.length > 0 && (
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
                      className="pl-6 pr-12 py-3 font-normal w-[400px]"
                    >
                      Domain
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Notify
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {domainRequests.map((item) => (
                    <tr
                      key={item.ID}
                      className={clsx(
                        "bg-white hover:bg-gray-50 border-b",
                      )}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        {moment(item.CREATED_AT).format(
                          "dddd, DD.MM.YYYY",
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {item.CUSTOMER_ID}
                      </td>
                      <td className="px-6 py-4">
                        {item.customers?.EMAIL}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap truncate max-w-[400px]">
                        <a
                          href={item.URL}
                          target="_blank"
                          className="text-blue-500"
                        >
                          {item.URL}
                        </a>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap truncate">
                        {item.NOTIFY ? "Yes" : "No"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap truncate">
                        <Button
                          onClick={() => handleDelete(item.ID)}
                          icon={<TrashIcon className="stroke-red-400" />}
                        />
                      </td>
                    </tr>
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

        {!loading && domainRequests.length < 1 && (
          <div className="h-[200px] flex justify-center items-center">
            <Empty />
          </div>
        )}
      </div>
    </AdminPageLayout>
  );
}


