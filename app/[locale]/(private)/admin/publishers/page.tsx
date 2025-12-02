"use client";

import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import Pagination from "@/components/Customized/Pagination";
import { PlusCircleIcon, SearchIcon, SettingsIcon } from "@/components/Icons";
import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import AddPublisherModal from "@/components/Modals/Portfolio/AddPublisherModalNew";
import BasicMeta from "@/components/Others/BasicMeta";
import Show from "@/components/Others/Show";
import Axios from "@/utils/axios";
import { Empty } from "antd";
import { Spinner } from "flowbite-react";
import moment from "moment";
import { Link } from "@/i18n/routing";
import { useEffect, useState } from "react";

interface Contact {
  FNAME?: string;
  LNAME?: string;
  EMAIL?: string;
  PHONE?: string;
}

interface Publisher {
  ID: string;
  COMPANY_NAME: string;
  TOTAL_SITES?: number;
  TOTAL_ORDERS?: number;
  CREATED_AT?: string;
  CONTACTS?: Contact[];
  TOTAL_PACKAGES?: number;
}

export default function AdminPublishersPage() {
  const pageSize = 15;
  const [page, setPage] = useState<number>(1);
  const [pageCount, setPageCount] = useState<number>(0);

  const [search, setSearch] = useState<string>("");
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  const [publishers, setPublishers] = useState<Publisher[]>([]);

  const [modalOpen, setModalOpen] = useState(false);

  const fetchPublishers = async () => {
    try {
      setLoading(true);
      const res = await Axios.post(
        "/api/admin/publisher-management/get-publishers",
        {
          page,
          pageSize,
          search,
        },
      );
      setPublishers(res?.data.data ?? []);
      setPageCount(Math.ceil(res?.data?.count / pageSize) ?? 0);
      setInitialLoad(false);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublishers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (initialLoad) return;
    fetchPublishers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    if (initialLoad) return;

    const handler = setTimeout(() => {
      setPage(1);
      fetchPublishers();
    }, 500);

    return () => {
      clearTimeout(handler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <AdminPageLayout>
      <BasicMeta title="Publishers" />

      <AddPublisherModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onDone={() => fetchPublishers()}
      />

      <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200 shadow-sm max-w-[1600px] mx-auto">
        <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
          <div className="flex gap-1 max-md:flex-wrap">
            <div className="flex-1 flex gap-2 my-auto">
              <div className="text-lg font-semibold leading-7 text-gray-900">
                Publisher
              </div>
              <div className="flex items-center"></div>
            </div>
            <div className="flex gap-3 text-sm leading-5 text-slate-700">
              <Button
                onClick={() => setModalOpen(true)}
                className="h-[40px]"
                icon={<PlusCircleIcon className="stroke-white" />}
                type="primary"
              >
                Add publisher
              </Button>

              <Input
                allowClear
                $height="40px"
                value={search}
                placeholder="Search"
                onChange={(e) => setSearch(e.target.value)}
                className="w-[210px] px-[16px]"
                prefix={<SearchIcon className="h-[20px] w-[20px]" />}
              />
            </div>
          </div>
        </div>

        {loading && (
          <div className="h-[800px] flex justify-center items-center">
            <Spinner />
          </div>
        )}

        {!loading && publishers?.length > 0 && (
          <>
            <div className="relative overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-[#475467] border-y">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Company
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Total sites
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Total orders
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Added On
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Contact Name
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Contact Email
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 font-normal whitespace-nowrap"
                    >
                      Contact Phone
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 font-normal whitespace-nowrap"
                    >
                      Packages
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal"></th>
                  </tr>
                </thead>
                <tbody>
                  {publishers.map((p) => (
                    <tr key={p.ID} className="bg-white border-b">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          {p?.COMPANY_NAME ?? "-"}
                        </div>
                      </td>
                      <td className="px-6 py-4">{p?.TOTAL_SITES ?? "-"}</td>
                      <td className="px-6 py-4">{p?.TOTAL_ORDERS ?? "-"}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {moment(p?.CREATED_AT).format("MMM D, YYYY")}
                      </td>
                      <td className="px-6 py-4">
                        <Show
                          IF={
                            !!p?.CONTACTS?.[0]?.FNAME ||
                            !!p?.CONTACTS?.[0]?.LNAME
                          }
                        >
                          <div className="flex gap-1">
                            <div>{p?.CONTACTS?.[0]?.FNAME}</div>
                            <div>{p?.CONTACTS?.[0]?.LNAME}</div>
                          </div>
                        </Show>
                        <Show
                          IF={
                            !p?.CONTACTS?.[0]?.FNAME && !p?.CONTACTS?.[0]?.LNAME
                          }
                        >
                          <>-</>
                        </Show>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="">
                            {p?.CONTACTS?.[0]?.EMAIL ?? "-"}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          {p?.CONTACTS?.[0]?.PHONE ?? "-"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {p?.TOTAL_PACKAGES! > 0 ? p?.TOTAL_PACKAGES : "-"}
                      </td>
                      <td className="px-6 py-4 text-right w-[70px]">
                        <Link href={`/admin/publishers/${p?.ID}`}>
                          <SettingsIcon className="w-4 h-4 stroke-[#475467] cursor-pointer" />
                        </Link>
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

        {!loading && publishers?.length < 1 && (
          <div className="h-[200px] flex justify-center items-center">
            <Empty />
          </div>
        )}
      </div>
    </AdminPageLayout>
  );
}


