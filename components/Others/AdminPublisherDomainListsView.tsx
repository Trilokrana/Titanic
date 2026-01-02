import React from "react";
import { PlusCircleIcon, SearchIcon, SettingsIcon } from "../Icons";
import Input from "../Customized/Input";
import {
  ExclamationCircleIcon,
  MinusCircleIcon,
} from "@heroicons/react/24/outline";
import Pagination from "../Customized/Pagination";
import { TPublisherDomain } from "@/types/publisher";
import { format, parseISO } from "date-fns";
import { App, Popover } from "antd";
import Spinner from "@/components/Customized/Spinner";
import Button from "../Customized/Button";
import Axios from "@/utils/axios";
import { cn } from "@/utils/cn";
import { Link } from "@/i18n/routing";
import IUProtected from "./IUProtected";
import { useMessage } from "@/hooks/useMessage";

const AdminPublisherDomainListsView = ({
  domains,
  totalSites,
  avgBuyingPrice,
  loading,
  page,
  pageCount,
  setPage,
  onSearch,
  onEditSite,
  onDeleted,
  setShowAddSiteModal,
}: {
  domains: TPublisherDomain[];
  totalSites: number;
  avgBuyingPrice: number;
  loading: boolean;
  page: number;
  pageCount: number;
  setPage: (page: number) => void;
  onSearch: (val: string) => void;
  onEditSite: (publisherOfferId: string) => void;
  onDeleted: () => void;
  setShowAddSiteModal: (show: boolean) => void;
}) => {
  const { modal } = App.useApp();
  const message = useMessage();
  const handleRemoveSite = (OFFER_ID: string) => {
    modal.confirm({
      title: "Confirm Deletion",
      content: "Are you sure you want to delete this site?",
      okText: "Delete",
      okButtonProps: {
        className: "bg-[#C34B4B!important] hover:bg-[#C34B4BCC!important]",
      },
      onOk: async () => {
        try {
          const res = await Axios.post(
            "/api/admin/portfolio/publishers/delete-publisher-offer",
            { OFFER_ID }
          );
          message.success("Site deleted successfully");
          onDeleted();
        } catch (error: any) {
          message.error(error.message);
        }
      },
    });
  };
  return (
    <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200  shadow-sm ">
      <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
        <div className="flex gap-1 max-md:flex-wrap">
          <div className="flex-1 flex gap-2 my-auto ">
            <div className="text-lg font-semibold leading-7 text-gray-900">
              Sites
            </div>
          </div>

          <IUProtected permissions={["PUBLISHERS-ALL-manage"]}>
            <div className="flex gap-3 text-sm leading-5 text-slate-700">
              <Button type="primary" onClick={() => setShowAddSiteModal(true)}>
                <PlusCircleIcon className="w-4 stroke-white stroke-2" />
                <div>Add site</div>
              </Button>
            </div>
          </IUProtected>
        </div>
      </div>

      <div className="flex flex-col justify-center self-stretch px-6 py-3 border-t">
        <div className="flex gap-1 justify-between w-full">
          <div className="flex gap-6">
            <div className="flex flex-col justify-center ">
              <div className="text-sm font-medium leading-5 text-gray-400">
                Number sites
              </div>
              <div className="mt-1 text-base leading-6 text-gray-900">
                {totalSites ?? 0}
              </div>
            </div>
            <div className="flex flex-col justify-center border-l border-gray-300 px-1.5 border-solid">
              <div className="text-sm font-medium leading-5 text-gray-400">
                Average Buying price
              </div>
              <div className="mt-1 text-slate-600">
                {avgBuyingPrice ? avgBuyingPrice + " €" : "-"}{" "}
              </div>
            </div>
          </div>
          <div className="flex">
            <Input
              allowClear
              $height="40px"
              placeholder="Search"
              onChange={(e) => onSearch(e.target.value)}
              className="w-[210px] px-[16px]"
              prefix={<SearchIcon className="h-[20px] w-[20px]" />}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex p-6 justify-center items-center w-full h-[400px]">
          <Spinner />
        </div>
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[#475467] border-y">
              <tr>
                <th scope="col" className="px-6 py-3 font-normal w-[400px]">
                  Domain
                </th>
                <th scope="col" className="px-6 py-3 font-normal">
                  Note
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-center">
                  Added
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-center">
                  Sales
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-center">
                  Cost
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 font-normal text-center whitespace-nowrap"
                >
                  Explicit Cost
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 font-normal text-center whitespace-nowrap"
                >
                  Sale Price
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 font-normal text-center whitespace-nowrap"
                >
                  Explicit Sale Price
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 font-normal text-right whitespace-nowrap"
                >
                  Total Profit
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 font-normal text-right whitespace-nowrap"
                ></th>
              </tr>
            </thead>
            <tbody>
              {domains.map((item) => (
                <tr key={item.ID} className="bg-white border-b ">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-1.5 whitespace-nowrap">
                      <Link
                        href={`https://${item.DOMAIN}`}
                        passHref
                        target="_blank"
                      >
                        <div className="hover:text-blue-600">{item.DOMAIN}</div>
                      </Link>
                    </div>
                  </td>
                  <td className="px-6 py-4 w-[70px] text-right">
                    <Popover content={item.NOTES} title="">
                      <ExclamationCircleIcon className="w-3.5 cursor-pointer" />
                    </Popover>
                  </td>
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    {format(parseISO(item.CREATED_AT), "d. MMM yy")}
                  </td>
                  {/* <td className="px-6 py-4 text-center">2294</td> */}
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    {item.TOTAL_SALES}
                  </td>
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    {item.COST ? item.COST + " €" : "-"}
                  </td>
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    {item.EXPLICIT_COST ? item.EXPLICIT_COST + " €" : "-"}
                  </td>
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    {item.SALE_PRICE ? item.SALE_PRICE + " €" : "-"}{" "}
                  </td>
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    {item.EXPLICIT_SALE_PRICE
                      ? item.EXPLICIT_SALE_PRICE + " €"
                      : "-"}{" "}
                  </td>
                  <td
                    className={cn("px-6 py-4 text-right whitespace-nowrap", {
                      "text-[#34A853]":
                        item.TOTAL_PROFIT && +item.TOTAL_PROFIT > 0,
                      "text-[#EA4335]":
                        item.TOTAL_PROFIT && +item.TOTAL_PROFIT < 0,
                    })}
                  >
                    {item.TOTAL_PROFIT ? item.TOTAL_PROFIT + " €" : "-"}
                  </td>
                  <td className="px-6 py-4 text-right flex gap-3">
                    <IUProtected permissions={["PUBLISHERS-ALL-manage"]}>
                      <SettingsIcon
                        className="stroke-content w-5 h-5 cursor-pointer"
                        onClick={() => onEditSite(item.ID)}
                      />
                      <MinusCircleIcon
                        className="stroke-content w-5 h-5 cursor-pointer"
                        onClick={() => handleRemoveSite(item.ID)}
                      />
                    </IUProtected>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
    </div>
  );
};

export default AdminPublisherDomainListsView;
