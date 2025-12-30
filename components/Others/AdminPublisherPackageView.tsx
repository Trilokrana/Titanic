import React from "react";
import Input from "../Customized/Input";
import { SearchIcon, SettingsIcon } from "../Icons";
import Pagination from "../Customized/Pagination";
import { format, parseISO } from "date-fns";
import Spinner from "@/components/Customized/Spinner";
import { cn } from "@/utils/cn";
import { Link } from "@/i18n/routing";
import { TPublisherPackage } from "@/types/publisher-package";
import Show from "./Show";

const AdminPublisherPackageView = ({
  packages,
  totalPackages,
  activeCount,
  inactiveCount,
  loading,
  page,
  pageCount,
  setPage,
  onSearch,
}: {
  packages: TPublisherPackage[];
  totalPackages: number;
  activeCount: number;
  inactiveCount: number;
  loading: boolean;
  page: number;
  pageCount: number;
  setPage: (page: number) => void;
  onSearch: (val: string) => void;
}) => {
  return (
    <div className="flex flex-col self-stretch bg-white rounded-xl border border-gray-200  shadow-sm ">
      <div className="flex flex-col px-6 pt-6 pb-3 w-full whitespace-nowrap">
        <div className="flex gap-1 max-md:flex-wrap">
          <div className="flex-1 flex gap-2 my-auto ">
            <div className="text-lg font-semibold leading-7 text-gray-900">
              Packages
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-center self-stretch px-6 py-3 border-t">
        <div className="flex gap-1 justify-between w-full">
          <div className="flex gap-6">
            <div className="flex flex-col justify-center ">
              <div className="text-sm font-medium leading-5 text-gray-400">
                Total
              </div>
              <div className="mt-1 text-base leading-6 text-gray-900">
                {activeCount + inactiveCount}
              </div>
            </div>
            <div className="flex flex-col justify-center border-l border-gray-300 px-1.5 border-solid">
              <div className="text-sm font-medium leading-5 text-gray-400">
                Active
              </div>
              <div className="mt-1 text-slate-600">{activeCount ?? "-"}</div>
            </div>
            <div className="flex flex-col justify-center border-l border-gray-300 px-1.5 border-solid">
              <div className="text-sm font-medium leading-5 text-gray-400">
                Inactive
              </div>
              <div className="mt-1 text-slate-600">{inactiveCount ?? "-"}</div>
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
        <div className="flex p-6 justify-center items-center w-full h-[200px]">
          <Spinner />
        </div>
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-[#475467] border-y">
              <tr>
                <th scope="col" className="px-6 py-3 font-normal w-[360px]">
                  Pckage Name
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-left">
                  Type
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-left">
                  Amount
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-left">
                  Quantity
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-left">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 font-normal text-left">
                  Created At
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 font-normal text-right"
                ></th>
              </tr>
            </thead>
            <tbody>
              <Show IF={packages.length === 0 && !loading}>
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    No packages found.
                  </td>
                </tr>
              </Show>
              {packages.map((item) => (
                <tr key={item.ID} className="bg-white border-b ">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-1.5">
                      <Link
                        href={`/admin/orders?search=${item.ID}`}
                        passHref
                        target="_blank"
                      >
                        <div className="hover:text-blue-600">
                          {item.PACKAGE_NAME}
                        </div>
                      </Link>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-left">{item.TYPE}</td>
                  <td className="px-6 py-4 text-left">
                    {item.AMOUNT ? item.AMOUNT + " €" : "-"}
                  </td>
                  <td className="px-6 py-4 text-left">
                    {item.QUANTITY ?? "-"}
                  </td>
                  <td
                    className={cn("px-6 py-4 text-left", {
                      "text-red-500": item.IS_ACTIVE === false,
                      "text-green-500": item.IS_ACTIVE === true,
                    })}
                  >
                    {item.IS_ACTIVE ? "Active" : "Inactive"}
                  </td>
                  <td className="px-6 py-4 text-left">
                    {format(parseISO(item.CREATED_AT), "d. MMM yy")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/admin/publisher-packages/${item.ID}`}
                      passHref
                      target="_blank"
                    >
                      <SettingsIcon className="stroke-content w-5 h-5 cursor-pointer" />
                    </Link>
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

export default AdminPublisherPackageView;
