import React, { useEffect, useState } from "react";
import Button from "../Customized/Button";
import { EditIcon, SettingsIcon, XIcon } from "../Icons";

import {
  ExclamationCircleIcon,
  MinusCircleIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import Pagination from "../Customized/Pagination";
import Axios from "@/utils/axios";
import { Empty, Popover, Tooltip, message, Popconfirm } from "antd";
import Spinner from "@/components/Customized/Spinner";
import CustomTooltip from "../Customized/Tooltip";
import { formatNumber } from "@/utils/functions";
import moment from "moment";
import { Link } from "@/i18n/routing";
import CreatePublisherOfferModal from "../Modals/Portfolio/CreatePublisherOfferModal";
import Show from "./Show";
import { cn } from "@/utils/cn";
import AddPublisherModal from "../Modals/Portfolio/AddPublisherModalNew";
import IUProtected from "./IUProtected";

interface Publisher {
  total_count: string;
  PUBLISHER_OFFER_ID: string;
  PUBLISHER_ID: string;
  NOTES: string;
  BUYING_PRICE: string;
  EXPLICIT_BUYING_PRICE: string;
  PRICE: string;
  EXPLICIT_PRICE: string;
  PROFIT: string;
  EXPLICIT_PROFIT: string;
  COMPANY_NAME: string;
  EMAILS: string[];
  PHONES: string[];
  CONTACT_NAMES: string[];
  LAST_ORDER_AT: string;
}

interface Props {
  onReload: () => void;
  domain: string;
}

const AdminProductAvailibilityView: React.FC<Props> = ({
  domain,
  onReload,
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingPublisherOfferId, setLoadingPublisherOfferId] = useState<
    string | null
  >(null);
  const [publishers, setPublishers] = useState<Publisher[]>([]);

  const [publisherOfferModalOpen, setPublisherOfferModalOpen] = useState(false);
  const [addPublisherModalOpen, setAddPublisherModalOpen] = useState(false);

  // pagination
  const pageSize = 10;
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/product-management/get-publishers",
        {
          domain,
          page,
          limit: pageSize,
        }
      );
      setPublishers(res.data.data);
      setPageCount(Math.ceil((res.data.count ?? 0) / pageSize) ?? 0);
    } catch (error: any) {
      return message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePublisherOffer = async (PUBLISHER_OFFER_ID: string) => {
    try {
      setLoadingPublisherOfferId(PUBLISHER_OFFER_ID);
      const res = await Axios.post(
        `/api/admin/publisher-management/remove-publisher-offer`,
        {
          OFFER_ID: PUBLISHER_OFFER_ID,
        }
      );
      message.success("Publisher offer removed successfully");
      await fetchData();
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoadingPublisherOfferId(null);
    }
  };

  useEffect(() => {
    setLoading(true);
  }, [page]);

  useEffect(() => {
    if (loading) {
      fetchData();
    }
  }, [loading]);

  return (
    <>
      <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200  shadow-sm ">
        <div className="flex px-6 pt-6 pb-3 w-full whitespace-nowrap">
          <div className="flex flex-1 gap-3 items-center">
            <div className="text-lg font-semibold leading-7 text-gray-900">
              Publishers
            </div>
            <div className="text-medium text-gray-900 leading-20">
              Total: {publishers?.[0]?.total_count ?? 0}
            </div>
          </div>
          <div className="flex items-center">
            <IUProtected permissions={["PUBLISHERS-ALL-manage"]}>
              <Show IF={!!publishers?.length}>
                <Button
                  type="primary"
                  onClick={() => {
                    setPublisherOfferModalOpen(true);
                  }}
                >
                  Add Publisher
                </Button>
              </Show>
            </IUProtected>
          </div>
        </div>

        {loading ? (
          <div className="h-[280px] w-full flex justify-center items-center">
            <Spinner />
          </div>
        ) : !publishers.length ? (
          <div>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No publishers found"
            />
            <div className="flex justify-center mb-6">
              <IUProtected permissions={["PUBLISHERS-ALL-manage"]}>
                <Button
                  type="primary"
                  onClick={() => {
                    setPublisherOfferModalOpen(true);
                  }}
                >
                  Add Publisher
                </Button>
              </IUProtected>
            </div>
          </div>
        ) : (
          <>
            <div className="relative overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-[#475467] border-y  whitespace-nowrap">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 font-normal whitespace-nowrap"
                    >
                      Publisher & Contact
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 font-normal whitespace-nowrap"
                    >
                      Email & Phone
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Last order
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Cost
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Profit
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Explicit Cost
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Explicit Profit
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Note
                    </th>
                    <th scope="col" className="px-6 py-3 font-normal">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {publishers.map((publisher, i) => (
                    <tr
                      key={publisher.PUBLISHER_ID}
                      className="bg-white border-b"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <div> {publisher.COMPANY_NAME} </div>
                          <div>
                            <Tooltip
                              title={
                                <span>
                                  {publisher.CONTACT_NAMES?.join(", ")}
                                </span>
                              }
                            >
                              <div className="max-w-[150px] truncate text-ellipsis text-xs">
                                {publisher.CONTACT_NAMES?.join(", ") ??
                                  " -"}{" "}
                              </div>
                            </Tooltip>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-[5px]">
                            <Tooltip
                              title={
                                <span>{publisher.EMAILS?.join(", ")}</span>
                              }
                            >
                              <span> {publisher.EMAILS?.[0] ?? " -"} </span>
                            </Tooltip>
                          </div>
                          <div className="flex items-center gap-[5px]">
                            <Tooltip
                              title={
                                <span>{publisher.PHONES?.join(", ")}</span>
                              }
                            >
                              <span className="text-xs">
                                {" "}
                                {publisher.PHONES?.[0] ?? " -"}{" "}
                              </span>
                            </Tooltip>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4  whitespace-nowrap">
                        {publisher?.LAST_ORDER_AT
                          ? moment(publisher?.LAST_ORDER_AT).format("DD MMM YY")
                          : " -"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {publisher.BUYING_PRICE
                          ? `${formatNumber(+publisher.BUYING_PRICE, "en")} €`
                          : "-"}
                      </td>
                      <td
                        className={cn("px-6 py-4 whitespace-nowrap", {
                          "text-[#34A853]":
                            publisher.PROFIT && +publisher.PROFIT > 0,
                          "text-[#EA4335]":
                            publisher.PROFIT && +publisher.PROFIT < 0,
                        })}
                      >
                        {publisher.PROFIT
                          ? `${formatNumber(+publisher.PROFIT, "en")} €`
                          : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {publisher.EXPLICIT_BUYING_PRICE
                          ? `${formatNumber(
                              +publisher.EXPLICIT_BUYING_PRICE,
                              "en"
                            )} €`
                          : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-[#34A853]">
                        {publisher.EXPLICIT_PROFIT
                          ? `${formatNumber(
                              +publisher.EXPLICIT_PROFIT,
                              "en"
                            )} €`
                          : "-"}
                      </td>
                      <td className="px-6 py-4">
                        <CustomTooltip
                          title={
                            <div className="max-w-[400px]">
                              {publisher.NOTES}
                            </div>
                          }
                          placement="bottom"
                        >
                          <ExclamationCircleIcon className="w-4 cursor-pointer" />
                        </CustomTooltip>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2 items-center">
                          <Link
                            href={`/admin/publishers/${publisher?.PUBLISHER_ID}`}
                          >
                            <SettingsIcon className="w-5 stroke-[2px] stroke-content cursor-pointer" />
                          </Link>
                          <IUProtected permissions={["PUBLISHERS-ALL-manage"]}>
                            <Popconfirm
                              title={
                                <span>Are you sure to remove this offer?</span>
                              }
                              onConfirm={() =>
                                handleRemovePublisherOffer(
                                  publisher?.PUBLISHER_OFFER_ID
                                )
                              }
                              okText="Yes"
                              cancelText="No"
                              okButtonProps={{ danger: true }}
                            >
                              <MinusCircleIcon className="stroke-content w-5 h-5 cursor-pointer" />
                            </Popconfirm>
                          </IUProtected>
                        </div>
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

      <CreatePublisherOfferModal
        open={publisherOfferModalOpen}
        onCancel={() => setPublisherOfferModalOpen(false)}
        domain={domain}
        onDone={() => {
          setPublisherOfferModalOpen(false);
          fetchData();
          onReload();
        }}
        onCreateNewPublisher={() => {
          setPublisherOfferModalOpen(false);
          setAddPublisherModalOpen(true);
        }}
      />

      <AddPublisherModal
        open={addPublisherModalOpen}
        onCancel={() => setAddPublisherModalOpen(false)}
        onDone={() => {
          setAddPublisherModalOpen(false);
        }}
      />
    </>
  );
};

export default AdminProductAvailibilityView;
