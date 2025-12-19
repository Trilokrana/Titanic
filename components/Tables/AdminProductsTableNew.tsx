import { Button, Checkbox, Tooltip } from "antd";
import { cn } from "@/utils/cn";
import React, { useState } from "react";
import Show from "../Others/Show";
import { Countries } from "@/data/countries";
import AdminProductExpandedRow from "../Others/AdminProductExpandedRow";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
} from "@heroicons/react/24/outline";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import { formatNumber } from "@/utils/functions";
import { SettingsIcon } from "../Icons";
import IUProtected from "../Others/IUProtected";
import {
  CaretDownOutlined,
  CaretUpOutlined,
  DownOutlined,
  UpOutlined,
} from "@ant-design/icons";
import { on } from "events";

type AdminProductsTableNewProps = {
  products: any[];
  onSelectRow: (id: string) => void;
  onSelectAllRows: () => void;
  selectAllRows: boolean;
  selectedRowIds: string[];
  section: string;
  sortColumn?: string;
  sortOrder?: "ASC" | "DESC" | undefined;
  onSortChange: (column: string, order: "ASC" | "DESC" | undefined) => void;
};

const SortHeader = ({
  label,
  col,
  sortColumn,
  sortOrder,
  onSortChange,
}: {
  label: string;
  col: string;
  sortColumn: string | undefined;
  sortOrder: "ASC" | "DESC" | undefined;
  onSortChange: (column: string, order: "ASC" | "DESC" | undefined) => void;
}) => {
  return (
    <th
      scope="col"
      className={cn("px-3 py-3 font-normal cursor-pointer", {
        "bg-gray-100": sortColumn === col && sortOrder !== undefined,
        "bg-transparent": sortColumn !== col || sortOrder === undefined,
      })}
      onClick={() => {
        if (sortColumn === col) {
          if (sortOrder === "ASC") {
            onSortChange(col, "DESC");
          } else if (sortOrder === "DESC") {
            onSortChange(col, undefined);
          } else {
            onSortChange(col, "ASC");
          }
        } else {
          onSortChange(col, "ASC");
        }
      }}
    >
      <div className="flex items-center gap-1">
        <div>{label}</div>
        <div className="flex flex-col">
          <CaretUpOutlined
            className={cn("w-2 -mb-0.5 text-gray-400", {
              "!text-black": sortColumn === col && sortOrder === "ASC",
            })}
          />
          <CaretDownOutlined
            className={cn("w-2 -mt-0.5 text-gray-400", {
              "!text-black": sortColumn === col && sortOrder === "DESC",
            })}
          />
        </div>
      </div>
    </th>
  );
};

const AdminProductsTableNew: React.FC<AdminProductsTableNewProps> = ({
  products,
  onSelectRow,
  onSelectAllRows,
  selectAllRows,
  selectedRowIds,
  section,
  sortColumn,
  sortOrder,
  onSortChange,
}) => {
  const [expandedRowIndex, setExpandedRowIndex] = useState<number | null>(null);

  const toggleExpandedRow = (index: number) => {
    setExpandedRowIndex((prevIndex) => (prevIndex === index ? null : index));
  };

  return (
    <>
      {/* Table starts */}
      <div className="relative overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-[#475467] border-b">
            <tr className="border-t">
              {/* <th scope="col" className="px-3 py-3 font-normal">
                <Checkbox onChange={onSelectAllRows} checked={selectAllRows} />
              </th> */}
              <th scope="col" className="px-3 py-3 font-normal">
                Product
              </th>
              <th scope="col" className="px-3 py-3 font-normal">
                Country
              </th>
              <Show IF={!section.startsWith("EXPLICIT")}>
                <th scope="col" className="px-3 py-3 font-normal">
                  Categories & Tags
                </th>
              </Show>

              <Show IF={section.startsWith("EXPLICIT")}>
                <th scope="col" className="px-3 py-3 font-normal">
                  Explicit Categories
                </th>
              </Show>

              <th scope="col" className="px-3 py-3 font-normal">
                Discount
              </th>

              <SortHeader
                label="Traffic"
                col="TRAFFIC"
                sortColumn={sortColumn}
                sortOrder={sortOrder}
                onSortChange={(column, order) => {
                  onSortChange(column, order);
                }}
              />

              <SortHeader
                label="DR"
                col="DR"
                sortColumn={sortColumn}
                sortOrder={sortOrder}
                onSortChange={(column, order) => {
                  onSortChange(column, order);
                }}
              />

              <SortHeader
                label="RL_RATIO"
                col="RL_RATIO"
                sortColumn={sortColumn}
                sortOrder={sortOrder}
                onSortChange={(column, order) => {
                  onSortChange(column, order);
                }}
              />

              <SortHeader
                label="Buying Price"
                col="BUYING_PRICE"
                sortColumn={sortColumn}
                sortOrder={sortOrder}
                onSortChange={(column, order) => {
                  onSortChange(column, order);
                }}
              />

              <SortHeader
                label="Selling Price"
                col="PRICE"
                sortColumn={sortColumn}
                sortOrder={sortOrder}
                onSortChange={(column, order) => {
                  onSortChange(column, order);
                }}
              />

              <SortHeader
                label="Profit Margin"
                col="PROFIT"
                sortColumn={sortColumn}
                sortOrder={sortOrder}
                onSortChange={(column, order) => {
                  onSortChange(column, order);
                }}
              />

              <SortHeader
                label="Profit (%)"
                col="PROFIT_PERCENTAGE"
                sortColumn={sortColumn}
                sortOrder={sortOrder}
                onSortChange={(column, order) => {
                  onSortChange(column, order);
                }}
              />
              <SortHeader
                label="Orders"
                col="ORDERS_COUNT"
                sortColumn={sortColumn}
                sortOrder={sortOrder}
                onSortChange={(column, order) => {
                  onSortChange(column, order);
                }}
              />
              <th scope="col" className="px-3 py-3 font-normal">
                Publishers
              </th>
              <th scope="col" className="px-3 py-3 font-normal">
                Packages
              </th>
              <th scope="col" className="px-3 py-3 font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((item: any, i: number) => (
              <React.Fragment key={item.ID}>
                <tr
                  className={cn("cursor-pointer  hover:bg-gray-50", {
                    "border-b": i !== expandedRowIndex,
                    "bg-gray-100": expandedRowIndex === i,
                    "bg-white": expandedRowIndex !== i,
                  })}
                  onClick={() => toggleExpandedRow(i)}
                >
                  {/* <td
                    className="px-3 py-4 whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={selectedRowIds.includes(item.ID)}
                      onChange={() => onSelectRow(item.ID)}
                    />
                  </td> */}
                  {/* Domain */}
                  <td className="px-3 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-semibold">
                        <a
                          href={`https://${item.DOMAIN}`}
                          target="_blank"
                          className=" hover:text-blue-600"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {item.DOMAIN}
                        </a>
                      </div>
                      <div className="text-xs">
                        {item?.AVAILABLE ? (
                          <span className="text-green-500">active</span>
                        ) : (
                          <span className="text-red-500">inactive</span>
                        )}
                      </div>
                    </div>
                  </td>
                  {/* Country */}
                  <td className="px-3 py-4 whitespace-nowrap">
                    <Image
                      className="h-[16px] min-w-[22px] w-[22px] rounded-[2.5px] shadow-[0px_2px_3px_0px rgba(0,0,0,0.10)]"
                      src={`/assets/svg/flags-icons/${Countries?.find(
                        (i) => i.country_name === item?.COUNTRY
                      )?.country_code?.toLowerCase()}.svg`}
                      alt={`${item?.COUNTRY} flag`}
                      width={22}
                      height={16}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </td>
                  {/* Categories & Tags */}
                  <Show IF={!section.startsWith("EXPLICIT")}>
                    <td className="px-3 py-4 whitespace-nowrap text-[13px]">
                      <div>{item?.NEW_CATEGORIES}</div>
                      <Tooltip title={item?.NEW_TAGS}>
                        <div className="text-xs text-gray-500 max-w-[180px] truncate">
                          {item?.NEW_TAGS}
                        </div>
                      </Tooltip>
                    </td>
                  </Show>

                  {/* Explicit Categories */}
                  <Show IF={section.startsWith("EXPLICIT")}>
                    <td className="px-3 py-4 whitespace-nowrap">
                      <Tooltip title={item?.EXPLICIT_SUBJECTS_TEMP}>
                        <div className=" max-w-[180px] truncate">
                          {item?.EXPLICIT_SUBJECTS_TEMP ?? "-"}
                        </div>
                      </Tooltip>
                    </td>
                  </Show>

                  <Show IF={!section.startsWith("EXPLICIT")}>
                    <td className="px-3 py-4 whitespace-nowrap">
                      {item?.SALE ? item?.SALE + "%" : "-"}
                    </td>
                  </Show>

                  <Show IF={section.startsWith("EXPLICIT")}>
                    <td className="px-3 py-4 whitespace-nowrap">
                      {item?.EXPLICIT_SALE ? item?.EXPLICIT_SALE + "%" : "-"}
                    </td>
                  </Show>

                  <td
                    className={cn("px-3 py-4 whitespace-nowrap", {
                      "bg-gray-100":
                        sortColumn === "TRAFFIC" && sortOrder !== undefined,
                    })}
                  >
                    {item?.TRAFFIC ? formatNumber(item?.TRAFFIC, "en") : "-"}
                  </td>
                  <td
                    className={cn("px-3 py-4 whitespace-nowrap", {
                      "bg-gray-100":
                        sortColumn === "DR" && sortOrder !== undefined,
                    })}
                  >
                    {item?.DR ? item?.DR : "-"}
                  </td>
                  <td
                    className={cn("px-3 py-4 whitespace-nowrap", {
                      "bg-gray-100":
                        sortColumn === "RL_RATIO" && sortOrder !== undefined,
                    })}
                  >
                    {item?.RL_RATIO ? formatNumber(item?.RL_RATIO, "en") : "-"}
                  </td>
                  {/* Buying Price */}
                  <td
                    className={cn("px-3 py-4 whitespace-nowrap text-[13px]", {
                      "bg-gray-100":
                        sortColumn === "BUYING_PRICE" &&
                        sortOrder !== undefined,
                    })}
                  >
                    <div className="flex gap-2">
                      <div>Normal</div>
                      <Show IF={!!item?.BUYING_PRICE}>
                        <div className="font-semibold">
                          {item?.BUYING_PRICE} €
                        </div>
                      </Show>
                      <Show IF={!!!item?.BUYING_PRICE}>
                        <div className="">-</div>
                      </Show>
                    </div>
                    <div className="flex gap-2">
                      <div>Explicit</div>
                      <Show IF={!!item?.EXPLICIT_BUYING_PRICE}>
                        <div className="font-semibold">
                          {item?.EXPLICIT_BUYING_PRICE} €
                        </div>
                      </Show>
                      <Show IF={!!!item?.EXPLICIT_BUYING_PRICE}>
                        <div className="">-</div>
                      </Show>
                    </div>
                  </td>
                  {/* Selling Price */}
                  <td
                    className={cn("px-3 py-4 whitespace-nowrap text-[13px]", {
                      "bg-gray-100":
                        sortColumn === "PRICE" && sortOrder !== undefined,
                    })}
                  >
                    <div className="flex gap-2">
                      <div>Normal</div>
                      <Show IF={item?.PRICE}>
                        <div className="font-semibold text-blue-600">
                          {item?.PRICE} €
                        </div>
                      </Show>
                      <Show IF={!item?.PRICE}>
                        <div className="">-</div>
                      </Show>
                    </div>
                    <div className="flex gap-2">
                      <div>Explicit</div>
                      <Show IF={item?.EXPLICIT_PRICE}>
                        <div className="font-semibold text-blue-600">
                          {item?.EXPLICIT_PRICE} €
                        </div>
                      </Show>
                      <Show IF={!item?.EXPLICIT_PRICE}>
                        <div className="">-</div>
                      </Show>
                    </div>
                  </td>
                  {/* Profit */}
                  <td
                    className={cn("px-3 py-4 whitespace-nowrap text-[13px]", {
                      "bg-gray-100":
                        sortColumn === "PROFIT" && sortOrder !== undefined,
                    })}
                  >
                    <div className="flex gap-2">
                      <div>Normal</div>
                      <Show IF={!!item?.PROFIT}>
                        <div
                          className={cn("font-semibold", {
                            "text-green-600": item?.PROFIT > 0,
                            "text-red-600": item?.PROFIT < 0,
                          })}
                        >
                          {item?.PROFIT} €
                        </div>
                      </Show>
                      <Show IF={!!!item?.PROFIT}>
                        <div className="">-</div>
                      </Show>
                    </div>
                    <div className="flex gap-2">
                      <div>Explicit</div>
                      <Show IF={!!item?.EXPLICIT_PROFIT}>
                        <div
                          className={cn("font-semibold", {
                            "text-green-600": item?.EXPLICIT_PROFIT > 0,
                            "text-red-600": item?.EXPLICIT_PROFIT < 0,
                          })}
                        >
                          {item?.EXPLICIT_PROFIT} €
                        </div>
                      </Show>
                      <Show IF={!!!item?.EXPLICIT_PROFIT}>
                        <div className="">-</div>
                      </Show>
                    </div>
                  </td>
                  {/* Profit % */}
                  <td
                    className={cn("px-3 py-4 whitespace-nowrap text-[13px]", {
                      "bg-gray-100":
                        sortColumn === "PROFIT_PERCENTAGE" &&
                        sortOrder !== undefined,
                    })}
                  >
                    <div className="flex gap-2">
                      <div>Normal</div>
                      <Show IF={!!item?.PROFIT_PERCENTAGE}>
                        <div
                          className={cn("font-semibold", {
                            "text-green-600": item?.PROFIT_PERCENTAGE > 0,
                            "text-red-600": item?.PROFIT_PERCENTAGE < 0,
                          })}
                        >
                          {item?.PROFIT_PERCENTAGE} %
                        </div>
                      </Show>
                      <Show IF={!!!item?.PROFIT_PERCENTAGE}>
                        <div className="">-</div>
                      </Show>
                    </div>
                    <div className="flex gap-2">
                      <div>Explicit</div>
                      <Show IF={!!item?.EXPLICIT_PROFIT_PERCENTAGE}>
                        <div
                          className={cn("font-semibold", {
                            "text-green-600":
                              item?.EXPLICIT_PROFIT_PERCENTAGE > 0,
                            "text-red-600":
                              item?.EXPLICIT_PROFIT_PERCENTAGE < 0,
                          })}
                        >
                          {item?.EXPLICIT_PROFIT_PERCENTAGE} %
                        </div>
                      </Show>
                      <Show IF={!!!item?.EXPLICIT_PROFIT_PERCENTAGE}>
                        <div className="">-</div>
                      </Show>
                    </div>
                  </td>
                  {/* Orders */}
                  <td className="px-3 py-4 whitespace-nowrap text-[13px]">
                    {item?.ORDERS_COUNT || 0}
                  </td>
                  <td className="px-3 py-4 whitespace-nowrap text-[13px]">
                    {item?.PUBLISHERS_COUNT || 0}
                  </td>
                  <td className="px-3 py-4 whitespace-nowrap text-[13px]">
                    {item?.PUBLISHER_PACKAGES?.length || 0}
                  </td>
                  <td className="px-3 py-4 whitespace-nowrap text-[13px] flex gap-2">
                    <Link
                      href={`/admin/products/${encodeURIComponent(item.DOMAIN)}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button icon={<ArrowRightIcon className="w-4 h-4" />} />
                    </Link>
                    <IUProtected permissions={["PRODUCTS-ALL-manage"]}>
                      <Link
                        href={`/admin/products/${encodeURIComponent(item.DOMAIN)}/edit`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          icon={
                            <SettingsIcon className="w-4 h-4 stroke-content" />
                          }
                        />
                      </Link>
                    </IUProtected>
                  </td>
                </tr>
                <Show IF={expandedRowIndex === i}>
                  <tr className="bg-gray-100 border-b">
                    <td className="px-3 py-4" colSpan={16}>
                      <AdminProductExpandedRow
                        record={item}
                        section={section}
                      />
                    </td>
                  </tr>
                </Show>
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
      {/* Table ends */}
    </>
  );
};

export default AdminProductsTableNew;
