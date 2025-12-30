"use client";

import Pagination from "@/components/Customized/Pagination";
import Button from "@/components/Customized/Button";
import { CheckPlainIcon, TrashIcon } from "@/components/Icons";
import CreateBatchModal from "@/components/Modals/Others/CreateBatchModal";
import Show from "@/components/Others/Show";
import { TypeDomainSubmission } from "@/types/portfolio";
import Axios from "@/utils/axios";
import { App, Checkbox, Empty, Modal, Select } from "antd";
import clsx from "clsx";
import Spinner from "@/components/Customized/Spinner";
import moment from "moment";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { useMessage } from "@/hooks/useMessage";

export default function AdminDomainSubmissionPage() {
  const t = useTranslations("Admin");
  const { modal } = App.useApp();
  const message = useMessage();
  const [domainList, setDomainList] = useState<TypeDomainSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingID, setLoadingID] = useState<string | null>(null);
  const [expandedRowIndex, setExpandedRowIndex] = useState<number | null>(null);

  const [filter, setFilter] = useState("ALL");

  const [pageSize] = useState(20);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await Axios.post("/api/admin/get-domain-submission", {
        page,
        pageSize,
        filter,
      });
      setDomainList(res?.data?.data ?? []);
      setCount(res?.data?.count ?? 0);
      setPageCount(res?.data?.count ? Math.ceil(res.data.count / pageSize) : 0);
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (ID: string) => {
    try {
      setLoadingID(ID);
      const res = await Axios.post("/api/admin/update-domain-submission", {
        ID,
      });
      const index = domainList.findIndex(
        (item) => item.ID === res.data?.data[0]?.ID
      );
      if (index !== -1) {
        const updatedList = [...domainList];
        updatedList[index] = res.data?.data[0];
        setDomainList(updatedList);
      }
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoadingID(null);
    }
  };

  const handleDelete = (id: string) => {
    modal.confirm({
      title: "Confirm Delete",
      content: "Are you sure you want to delete this submission?",
      okType: "danger",
      okText: "Delete",
      onOk: async () => {
        try {
          await Axios.post("/api/admin/delete-domain-submission", { ID: id });
          message.success("Submission deleted successfully");
          fetchData();
        } catch (error: any) {
          message.error(error.message);
        }
      },
      onCancel: () => {
        console.log("canceled");
      },
    });
  };

  const handleSelectAll = () => {
    const allIds = selectAll ? [] : domainList.map((item) => item.ID);
    setSelectedIds(allIds);
    setSelectAll(!selectAll);
  };

  const handleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateBatch = () => {
    if (selectedIds?.length) {
      setModalOpen(true);
    } else {
      message.info(t("PleaseSelectAtLeastOneRecord"));
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, page]);

  return (
    <>
      <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
          <div className="flex gap-1 max-md:flex-wrap">
            <div className="flex-1 flex gap-2 my-auto">
              <div className="text-lg font-semibold leading-7 text-gray-900">
                Publisher Domain Submission
              </div>
              <div className="flex items-center">
                <div className="justify-center px-2 text-xs font-medium leading-5 text-center text-indigo-600 bg-purple-50 rounded-2xl border border-purple-200 border-solid mix-blend-multiply">
                  {count}
                </div>
              </div>
            </div>
            <div className="flex gap-3 text-sm leading-5 text-slate-700">
              <Select
                value={filter}
                style={{ width: 200 }}
                onChange={(val) => setFilter(val)}
                options={[
                  { value: "ALL", label: "All" },
                  { value: "BATCH_UPLOAD", label: "Uploaded To Batch" },
                  {
                    value: "PENDING_BATCH_UPLOAD",
                    label: "Not Uploaded to Batch",
                  },
                ]}
              />
              <Button
                disabled={!selectedIds?.length}
                onClick={handleCreateBatch}
              >
                Create Batch
              </Button>
            </div>
          </div>
        </div>

        {loading && (
          <div className="h-[200px] flex justify-center items-center">
            <Spinner />
          </div>
        )}

        {!loading && domainList.length > 0 && (
          <>
            <div className="relative overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-[#475467] border-y">
                  <tr>
                    <th scope="col" className="px-6 py-3 font-normal">
                      <Checkbox
                        onChange={handleSelectAll}
                        checked={selectAll}
                      />
                    </th>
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
                      Domain
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 font-normal whitespace-nowrap"
                    >
                      Added to Batch
                    </th>
                    <th
                      scope="col"
                      className="pl-3 pr-3 text-center py-3 font-normal w-[200px]"
                    >
                      Mark as read
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {domainList.map((item, i) => (
                    // eslint-disable-next-line react/no-array-index-key
                    <React.Fragment key={i}>
                      <tr
                        className={clsx(
                          "bg-white cursor-pointer hover:bg-gray-50",
                          {
                            "border-b": i !== expandedRowIndex,
                            "text-gray-400": !!item.SEEN_AT,
                          }
                        )}
                        onClick={() =>
                          expandedRowIndex !== i
                            ? setExpandedRowIndex(i)
                            : setExpandedRowIndex(null)
                        }
                      >
                        <td
                          className="px-6 py-4 whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Checkbox
                            checked={selectedIds.includes(item.ID)}
                            onChange={() => handleSelectRow(item.ID)}
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {moment(item.CREATED_AT).format("dddd, DD.MM.YYYY")}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {item.CUSTOMER_ID}
                        </td>
                        <td className="px-6 py-4">{item.customers?.EMAIL}</td>
                        <td className="px-6 py-4 whitespace-nowrap truncate max-w-[200px]">
                          {item.DOMAIN}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {item.BATCH_TRANSFER === "YES" ? "YES" : "-"}
                        </td>
                        <td
                          onClick={(e) => e.stopPropagation()}
                          className="px-6 py-4 whitespace-nowrap truncate max-w-[200px] flex justify-center"
                        >
                          {item.SEEN_AT ? (
                            <div className="pr-1">
                              <CheckPlainIcon className="w-[14px] !stroke-gray-500" />
                            </div>
                          ) : (
                            <Button
                              onClick={() => handleMarkAsRead(item.ID)}
                              icon={
                                <CheckPlainIcon className="w-[14px] !stroke-[#369F17]" />
                              }
                              size="small"
                              shape="circle"
                              loading={loadingID === item.ID}
                            />
                          )}
                        </td>
                        <td
                          className="px-6 py-4 whitespace-nowrap truncate"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button
                            onClick={() => handleDelete(item.ID)}
                            icon={<TrashIcon className="stroke-red-400" />}
                          />
                        </td>
                      </tr>
                      {expandedRowIndex === i ? (
                        <tr className="bg-white border-b">
                          <td className="px-6 py-4" colSpan={8}>
                            <div className="grid grid-cols-5 gap-4">
                              <div className="space-y-2 col-span-3 bg-gray-50 p-4 rounded-lg">
                                <div className="font-semibold text-16 pb-4">
                                  Backlink Details:
                                </div>
                                <div className="flex justify-between">
                                  <div>Price:</div>
                                  <div>
                                    {item.PRICE} {item.CURRENCY}
                                  </div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Link Type:</div>
                                  <div>{item.LINK_TYPE}</div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Delivery Days:</div>
                                  <div>{item.DELIVERY_DAYS}</div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Language:</div>
                                  <div>{item.LANGUAGE}</div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Article will be online for:</div>
                                  <div>
                                    {item.GUARANTEED_ONLINE_FOR}
                                    <Show
                                      IF={!!item.GUARANTEED_ONLINE_FOR_NOTES}
                                    >
                                      <span>
                                        ({item.GUARANTEED_ONLINE_FOR_NOTES})
                                      </span>
                                    </Show>
                                  </div>
                                </div>
                                <div className="flex justify-between gap-12">
                                  <div>Categories:</div>
                                  <div>{item.NEW_CATEGORIES}</div>
                                </div>
                                <div className="flex justify-between gap-12">
                                  <div>Tags:</div>
                                  <div>{item.NEW_TAGS}</div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Article will be marked or tagged:</div>
                                  <div>
                                    {item.ADVERTISING_LABELLING}
                                    <Show
                                      IF={!!item.ADVERTISING_LABELLING_NOTES}
                                    >
                                      <span>
                                        ({item.ADVERTISING_LABELLING_NOTES})
                                      </span>
                                    </Show>
                                  </div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Explicit Subjects:</div>
                                  <div>
                                    {item.EXPLICIT_SUBJECTS}
                                    <Show IF={!!item.EXPLICIT_SUBJECTS_NOTES}>
                                      <span>
                                        ({item.EXPLICIT_SUBJECTS_NOTES})
                                      </span>
                                    </Show>
                                  </div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Explicit Price:</div>
                                  <div>{item.EXPLICIT_PRICE}</div>
                                </div>
                              </div>

                              <div className="space-y-2 col-span-2 bg-gray-50 p-4 rounded-lg">
                                <div className="font-semibold text-16 pb-4">
                                  Publisher Contact:
                                </div>
                                <div className="flex justify-between">
                                  <div>Owner:</div>
                                  <div>
                                    {item.IS_OWNER ? "YES" : "NO"}
                                    <Show IF={!!item.IS_OWNER_NOTES}>
                                      <span>({item.IS_OWNER_NOTES})</span>
                                    </Show>
                                  </div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Reseller:</div>
                                  <div>
                                    {item.IS_RESELLER ? "YES" : "NO"}
                                    <Show IF={!!item.IS_RESELLER_NOTES}>
                                      <span>({item.IS_RESELLER_NOTES})</span>
                                    </Show>
                                  </div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Full Name:</div>
                                  <div>
                                    {item.FNAME} {item.LNAME}
                                  </div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Email:</div>
                                  <div>{item.EMAIL}</div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Phone:</div>
                                  <div>{item.PHONE}</div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Discounts:</div>
                                  <div>{item.DISCOUNTS}</div>
                                </div>
                                <div className="flex justify-between">
                                  <div>Notes:</div>
                                  <div>{item.NOTES}</div>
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

        {!loading && domainList.length < 1 && (
          <div className="h-[200px] flex justify-center items-center">
            <Empty />
          </div>
        )}
      </div>

      <CreateBatchModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onImportComplete={() => {
          setSelectedIds([]);
          fetchData();
        }}
        domains={domainList.filter((domain) => selectedIds.includes(domain.ID))}
      />
    </>
  );
}
