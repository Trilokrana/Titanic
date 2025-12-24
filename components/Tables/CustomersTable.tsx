import {
  ArrowRightCirce,
  CheckIcon2,
  HourGlassIcon,
  MaiIcon,
} from "@/components/Icons";
import { ICustomerAdmin as ICustomer } from "@/types/customer";
import { formatDurationBetweenDates } from "@/utils/functions";
import {
  ChartBarSquareIcon,
  ChevronUpDownIcon,
  Cog8ToothIcon,
  ExclamationTriangleIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";
import { Table } from "flowbite-react";
import moment from "moment";
import { Link, useRouter } from "@/i18n/routing";
import {
  HeadCell,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "../Customized/Table";
import { useShared } from "@/context/SharedContext";
import Button from "../Customized/Button";
import { Empty, Popover } from "antd";
import { CheckCircleFilled, CloseCircleOutlined } from "@ant-design/icons";
import Show from "../Others/Show";

const format = (amount: number) => {
  let str = amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return str;
};

interface CustomerTableColumn {
  name: string;
  key: string;
  width: string;
  allow_sort?: boolean;
}

const Columns: CustomerTableColumn[] = [
  {
    name: "DATE",
    key: "CREATED_AT",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "ID",
    key: "ID",
    width: "500px",
  },
  {
    name: "NAME",
    key: "NAME",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "COMPANY",
    key: "COMPANY",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "EMAIL",
    key: "EMAIL",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "PHONE",
    key: "PHONE",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "APPROVED IN",
    key: "APPROVED IN",
    width: "500px",
  },
  {
    name: "BUDGET",
    key: "BUDGET",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "BALANCE",
    key: "BALANCE",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "LTV",
    key: "LTV",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "TOTAL ORDERS",
    key: "TOTAL_ORDERS",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "LAST LOGIN",
    key: "LAST_LOGGED_IN",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "CART ACTIVITY",
    key: "LAST_CART_ACTIVITY",
    width: "500px",
  },
  {
    name: "CHECKOUT",
    key: "LAST_CHECKOUT_SESSION",
    width: "500px",
  },
  {
    name: "CART (C)",
    key: "CART (C)",
    width: "500px",
  },
  {
    name: "CART (T)",
    key: "CART (T)",
    width: "500px",
  },
  {
    name: "FPV",
    key: "FPV",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "COMPANY TYPE",
    key: "COMPANY_TYPE",
    width: "500px",
  },
  {
    name: "NEW BUDGET",
    key: "NEW_BUDGET",
    width: "500px",
  },
  {
    name: "SEO EXPERTISE",
    key: "SEO_KNOWLEDGE",
    width: "500px",
  },
  {
    name: "SEO TOOLS USAGE",
    key: "SEO_TOOLS_USED",
    width: "500px",
  },
  {
    name: "INTERESTS",
    key: "INTERESTS",
    width: "500px",
  },
  {
    name: "REF SOURCES",
    key: "SOURCES",
    width: "500px",
  },
  {
    name: "OTHER SOURCE",
    key: "OTHER_SOURCE",
    width: "500px",
  },
  {
    name: "LEAD SCORE",
    key: "LEAD_SCORE",
    width: "500px",
  },
];

const AdAgencyCols: CustomerTableColumn[] = [
  {
    name: "DATE",
    key: "CREATED_AT",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "ID",
    key: "ID",
    width: "500px",
  },
  {
    name: "NAME",
    key: "NAME",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "COMPANY",
    key: "COMPANY",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "EMAIL",
    key: "EMAIL",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "PHONE",
    key: "PHONE",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "APPROVED IN",
    key: "APPROVED IN",
    width: "500px",
  },
  {
    name: "BUDGET",
    key: "BUDGET",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "BALANCE",
    key: "BALANCE",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "LTV",
    key: "LTV",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "TOTAL ORDERS",
    key: "TOTAL_ORDERS",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "LAST LOGIN",
    key: "LAST_LOGGED_IN",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "CART ACTIVITY",
    key: "LAST_CART_ACTIVITY",
    width: "500px",
  },
  {
    name: "CHECKOUT",
    key: "LAST_CHECKOUT_SESSION",
    width: "500px",
  },
  {
    name: "CART (C)",
    key: "CART (C)",
    width: "500px",
  },
  {
    name: "CART (T)",
    key: "CART (T)",
    width: "500px",
  },
  {
    name: "FPV",
    key: "FPV",
    width: "500px",
    allow_sort: true,
  },
  {
    name: "COMPANY TYPE",
    key: "COMPANY_TYPE",
    width: "500px",
  },
  {
    name: "NEW BUDGET",
    key: "NEW_BUDGET",
    width: "500px",
  },
  {
    name: "SEO EXPERTISE",
    key: "SEO_KNOWLEDGE",
    width: "500px",
  },
  {
    name: "SEO TOOLS USAGE",
    key: "SEO_TOOLS_USED",
    width: "500px",
  },
  {
    name: "INTERESTS",
    key: "INTERESTS",
    width: "500px",
  },
  {
    name: "REF SOURCES",
    key: "SOURCES",
    width: "500px",
  },
  {
    name: "OTHER SOURCE",
    key: "OTHER_SOURCE",
    width: "500px",
  },
  {
    name: "LEAD SCORE",
    key: "LEAD_SCORE",
    width: "500px",
  },
  {
    name: "UTM SOURCE",
    key: "UTM_SOURCE",
    width: "500px",
  },
  // {
  //   name: "UTM MEDIUM",
  //   key: "UTM_MEDIUM",
  //   width: "500px",
  // },
  // {
  //   name: "UTM CAMPAIGN",
  //   key: "UTM_CAMPAIGN",
  //   width: "500px",
  // },
  // {
  //   name: "UTM TERM",
  //   key: "UTM_TERM",
  //   width: "500px",
  // },
  // {
  //   name: "UTM CONTENT",
  //   key: "UTM_CONTENT",
  //   width: "500px",
  // },
  // {
  //   name: "REG SOURCE",
  //   key: "SOURCE",
  //   width: "500px",
  // },
  // {
  //   name: "UTM",
  //   key: "UTM",
  //   width: "500px",
  // },
  {
    name: "SOURCE",
    key: "SOURCE",
    width: "500px",
  },
  {
    name: "VERIFICATION",
    key: "VERIFICATION",
    width: "500px",
  },
  {
    name: "STATUS",
    key: "STATUS",
    width: "500px",
  },
  {
    name: "ACTIONS",
    key: "ACTIONS",
    width: "500px",
  },
];

const MarketingColumns: CustomerTableColumn[] = [
  {
    name: "UTM SOURCE",
    key: "UTM_SOURCE",
    width: "500px",
  },
  {
    name: "UTM MEDIUM",
    key: "UTM_MEDIUM",
    width: "500px",
  },
  {
    name: "UTM CAMPAIGN",
    key: "UTM_CAMPAIGN",
    width: "500px",
  },
  {
    name: "UTM TERM",
    key: "UTM_TERM",
    width: "500px",
  },
  {
    name: "UTM CONTENT",
    key: "UTM_CONTENT",
    width: "500px",
  },

  {
    name: "REG SOURCE",
    key: "SOURCE",
    width: "500px",
  },
  {
    name: "VERIFICATION",
    key: "VERIFICATION",
    width: "500px",
  },
  {
    name: "STATUS",
    key: "STATUS",
    width: "500px",
  },
  {
    name: "ACTIONS",
    key: "ACTIONS",
    width: "500px",
  },
];

const AdminColumns: CustomerTableColumn[] = [
  {
    name: "UTM",
    key: "UTM",
    width: "500px",
  },
  {
    name: "VERIFICATION",
    key: "VERIFICATION",
    width: "500px",
  },
  {
    name: "STATUS",
    key: "STATUS",
    width: "500px",
  },
  {
    name: "ACTIONS",
    key: "ACTIONS",
    width: "500px",
  },
];

const UtmPopup = ({ customer }: { customer: ICustomer }) => {
  const utmData = {
    UTM_SOURCE: customer.UTM_SOURCE,
    UTM_MEDIUM: customer.UTM_MEDIUM,
    UTM_CAMPAIGN: customer.UTM_CAMPAIGN,
    UTM_TERM: customer.UTM_TERM,
    UTM_CONTENT: customer.UTM_CONTENT,
  };
  const areAllValuesEmpty = () => {
    if (utmData) {
      const values = Object.values(utmData);
      return values.every((val: any) => val === null || val.trim() === "");
    }
    return true;
  };
  return (
    <>
      <div className="text-14 mt-4 mb-4 space-y-4">
        {areAllValuesEmpty() ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        ) : (
          <>
            <div>
              <div className="text-xs font-medium text-gray-500">
                UTM Source:
              </div>
              <div> {utmData?.UTM_SOURCE}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-gray-500">
                UTM Medium:
              </div>
              <div> {utmData?.UTM_MEDIUM}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-gray-500">
                UTM Campaign:
              </div>
              <div> {utmData?.UTM_CAMPAIGN}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-gray-500">UTM Term:</div>
              <div> {utmData?.UTM_TERM}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-gray-500">
                UTM Content:
              </div>
              <div> {utmData?.UTM_CONTENT}</div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default function CustomersTable({
  customers,
  onSettings,
  onEdit,
  onSort,
  activeSortColumn,
  displayColumns,
}: {
  customers: ICustomer[];
  onSettings: (customer: ICustomer) => void;
  onEdit: (customer: ICustomer) => void;
  onSort: (col: string) => void;
  activeSortColumn: string;
  displayColumns: string[];
}) {
  const router = useRouter();
  const { user, internalUser } = useShared();
  let filteredColumns: CustomerTableColumn[] = [];

  if (
    internalUser?.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
    // internalUser?.PERMISSIONS?.includes("CUSTOMERS-ALL-view_MINI") &&
    // !internalUser?.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
  ) {
    filteredColumns = [...AdAgencyCols];
  } else if (
    user?.isMarketingAdmin ||
    !internalUser?.PERMISSIONS?.includes("CONFIGS-ALL-manage")
  ) {
    filteredColumns = [...Columns, ...MarketingColumns];
  } else {
    filteredColumns = [...Columns, ...AdminColumns];
  }

  filteredColumns = filteredColumns?.filter((item) =>
    displayColumns?.includes(item?.key)
  );

  const handleSortClick = (col: string, allowSort: boolean) => () => {
    if (!allowSort) return;
    onSort(col);
  };

  return (
    <>
      <div className="px-[15px] overflow-x-auto overflow-y-hidden">
        <Table>
          <colgroup>
            {filteredColumns.map((col, index) => (
              <col key={index} style={{ width: col.width ?? "auto" }} />
            ))}
          </colgroup>

          <TableHead className="bg-white divide-y">
            <TableRow>
              {filteredColumns.map((col, index) => (
                <HeadCell
                  key={index}
                  onClick={handleSortClick(
                    col.key ?? col.name,
                    !!col?.allow_sort
                  )}
                  className={`rounded-none cursor-pointer whitespace-nowrap ${
                    activeSortColumn === col.key ? "bg-secondary" : "bg-white"
                  }`}
                >
                  <button className="flex items-center">
                    <span className={!!col.key ? "" : "sr-only"}>
                      {col.name}
                    </span>
                    {col?.allow_sort && (
                      <div>
                        <ChevronUpDownIcon className="h-3 w-4 ml-1" />
                      </div>
                    )}
                  </button>
                </HeadCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {customers.map((customer, index) => (
              <TableRow key={index}>
                <Show IF={displayColumns?.includes("CREATED_AT")}>
                  <TableCell>
                    {moment(customer.CREATED_AT).format("DD.MM.YY")}
                  </TableCell>
                </Show>
                <Show IF={displayColumns?.includes("ID")}>
                  <TableCell>
                    <span className="whitespace-nowrap">{customer.ID}</span>
                  </TableCell>
                </Show>
                <Show
                  IF={
                    displayColumns?.includes("NAME") &&
                    internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
                  }
                >
                  <TableCell>
                    <span className="whitespace-nowrap">
                      {customer.FNAME
                        ? `${customer.FNAME + " " + customer.LNAME}`
                        : " - "}
                    </span>
                  </TableCell>
                </Show>
                <Show IF={displayColumns?.includes("COMPANY")}>
                  <TableCell className="whitespace-nowrap">
                    {customer.COMPANY}
                  </TableCell>
                </Show>
                <Show
                  IF={
                    displayColumns?.includes("EMAIL") &&
                    internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
                  }
                >
                  <TableCell>{customer.EMAIL}</TableCell>
                </Show>
                <Show
                  IF={
                    displayColumns?.includes("PHONE") &&
                    internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
                  }
                >
                  <TableCell>
                    <span className="whitespace-nowrap">
                      {customer.PHONE ?? " - "}
                    </span>
                  </TableCell>
                </Show>
                <Show
                  IF={
                    displayColumns?.includes("APPROVED IN") &&
                    internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
                  }
                >
                  <TableCell>
                    {customer.STATUS !== "SIGNED_UP"
                      ? formatDurationBetweenDates(
                          customer.CREATED_AT,
                          customer.ACTIVATED_AT
                        )
                      : " - "}
                  </TableCell>
                </Show>
                <Show IF={displayColumns?.includes("BUDGET")}>
                  <TableCell>
                    <span className="whitespace-nowrap">
                      {format(Math.ceil(+customer.BUDGET))} €
                    </span>
                  </TableCell>
                </Show>
                <Show
                  IF={
                    displayColumns?.includes("BALANCE") &&
                    internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
                  }
                >
                  <TableCell>
                    <span className="whitespace-nowrap">
                      {format(Math.ceil(+customer.BALANCE))} €
                    </span>
                  </TableCell>
                </Show>
                <Show
                  IF={internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")}
                >
                  <>
                    <Show IF={displayColumns?.includes("LTV")}>
                      <TableCell>
                        <span className="font-semibold whitespace-nowrap">
                          {format(Math.ceil(+customer.LTV))} €
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("TOTAL_ORDERS")}>
                      <TableCell>
                        <span className="font-semibold whitespace-nowrap">
                          {format(Math.ceil(+customer.TOTAL_ORDERS))}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("LAST_LOGGED_IN")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.LAST_LOGGED_IN
                            ? moment(customer.LAST_LOGGED_IN).fromNow()
                            : "N/A"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("LAST_CART_ACTIVITY")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.CART?.LAST_CART_ACTIVITY
                            ? moment(
                                customer.CART?.LAST_CART_ACTIVITY
                              ).fromNow()
                            : "N/A"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show
                      IF={displayColumns?.includes("LAST_CHECKOUT_SESSION")}
                    >
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.LAST_CHECKOUT_SESSION
                            ? moment(customer.LAST_CHECKOUT_SESSION).fromNow()
                            : "N/A"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("CART (C)")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.CART?.ITEMS_COUNT ?? 0}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("CART (T)")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.CART?.TOTAL ?? 0} €
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("FPV")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.FIRST_ORDER_VALUE ?? 0} €
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("COMPANY_TYPE")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.COMPANY_TYPE ?? "N/A"}
                        </span>
                      </TableCell>
                    </Show>
                  </>
                </Show>
                <Show IF={displayColumns?.includes("NEW_BUDGET")}>
                  <TableCell>
                    <span className="whitespace-nowrap">
                      {customer.NEW_BUDGET ?? "N/A"}
                    </span>
                  </TableCell>
                </Show>

                <Show
                  IF={internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")}
                >
                  <>
                    <Show IF={displayColumns?.includes("SEO_KNOWLEDGE")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.SEO_KNOWLEDGE ?? "N/A"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("SEO_TOOLS_USED")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.SEO_TOOLS_USED ?? "N/A"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("INTERESTS")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.INTERESTS
                            ? customer.INTERESTS?.join(", ")
                            : "N/A"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("SOURCES")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.SOURCES
                            ? customer.SOURCES?.join(", ")
                            : "N/A"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("OTHER_SOURCE")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.OTHER_SOURCE ?? "N/A"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("LEAD_SCORE")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.LEAD_SCORE ?? "N/A"}
                        </span>
                      </TableCell>
                    </Show>
                  </>
                </Show>

                {/* For marketing users display the UTM params directly as columns */}
                {user?.isMarketingAdmin ||
                !internalUser?.PERMISSIONS?.includes("CUSTOMERS-ALL-manage") ? (
                  <>
                    <Show IF={displayColumns?.includes("UTM_SOURCE")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.UTM_SOURCE ?? "-"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("UTM_MEDIUM")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.UTM_MEDIUM ?? "-"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("UTM_CAMPAIGN")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.UTM_CAMPAIGN ?? "-"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("UTM_TERM")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.UTM_TERM ?? "-"}
                        </span>
                      </TableCell>
                    </Show>
                    <Show IF={displayColumns?.includes("UTM_CONTENT")}>
                      <TableCell>
                        <span className="whitespace-nowrap">
                          {customer.UTM_CONTENT ?? "-"}
                        </span>
                      </TableCell>
                    </Show>
                  </>
                ) : (
                  <Show IF={displayColumns?.includes("UTM")}>
                    <TableCell>
                      <Popover
                        content={<UtmPopup customer={customer} />}
                        title="Urchin Tracking Module"
                      >
                        <Button
                          className="!h-[40px] !w-[40px] bg-secondary"
                          icon={<ChartBarSquareIcon className="h-5" />}
                        />
                      </Popover>
                    </TableCell>
                  </Show>
                )}
                <Show
                  IF={
                    (displayColumns?.includes("SOURCE") ||
                      displayColumns?.includes("REG SOURCE")) &&
                    internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
                  }
                >
                  <TableCell>
                    <span className="whitespace-nowrap">
                      {customer.SOURCE ?? "-"}
                    </span>
                  </TableCell>
                </Show>
                <Show
                  IF={
                    displayColumns?.includes("VERIFICATION") &&
                    internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
                  }
                >
                  <TableCell>
                    {customer.IS_VERIFIED ? (
                      <div className="w-[120px] h-[40px] text-14 rounded-md font-medium flex justify-center items-center bg-secondary text-yellow-500">
                        <CheckCircleFilled className="h-[14px] w-[14px] mr-2" />
                        Verified
                      </div>
                    ) : (
                      <div className="w-[120px] h-[40px] text-14 rounded-md font-medium flex justify-center items-center bg-secondary text-red-700">
                        <CloseCircleOutlined className="h-[14px] w-[14px] mr-2" />
                        Unverified
                      </div>
                    )}
                  </TableCell>
                </Show>
                <Show
                  IF={
                    displayColumns?.includes("STATUS") &&
                    internalUser.PERMISSIONS?.includes("CUSTOMERS-ALL-view")
                  }
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {customer.STATUS === "CUSTOMER" ? (
                        <div className="w-[140px] h-[40px] text-14 rounded-md font-semibold flex justify-center items-center bg-[#4BC34B] text-white">
                          <CheckIcon2 className="h-[14px] w-[14px] mr-2" />
                          Customer
                        </div>
                      ) : customer.STATUS === "DEACTIVATED" ? (
                        <div className="w-[140px] h-[40px] text-14 rounded-md font-semibold flex justify-center items-center bg-[#C34B4B] text-white">
                          <ExclamationTriangleIcon className="h-[14px] w-[14px] mr-2" />
                          Deactivated
                        </div>
                      ) : customer.STATUS === "REGISTERED" ? (
                        <div className="w-[140px] h-[40px] text-14 rounded-md font-semibold flex justify-center items-center bg-[#4C4CC3] text-white">
                          <HourGlassIcon className="h-[14px] w-[14px] mr-2" />
                          Registered
                        </div>
                      ) : (
                        <div className="w-[140px] h-[40px] text-14 rounded-md font-semibold flex justify-center items-center bg-[#FBBC05] text-white">
                          <MaiIcon className="h-[14px] w-[14px] mr-2" />
                          Signed Up
                        </div>
                      )}
                    </div>
                  </TableCell>
                </Show>
                <Show IF={displayColumns?.includes("ACTIONS")}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {internalUser?.PERMISSIONS?.includes(
                        "CUSTOMERS-ALL-manage"
                      ) && (
                        <>
                          <button
                            onClick={() => onSettings(customer)}
                            className="hover-white h-[40px] w-[40px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary"
                          >
                            <Cog8ToothIcon className="h-[24px] w-[24px]" />
                          </button>
                          <button
                            onClick={() => onEdit(customer)}
                            className="hover-white h-[40px] w-[40px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary"
                          >
                            <PencilSquareIcon className="h-[24px] w-[24px]" />
                          </button>
                          <button
                            onClick={() =>
                              router.push(`/admin/customers/${customer.ID}`)
                            }
                            className="hover-white h-[40px] w-[40px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary"
                          >
                            <ArrowRightCirce className="h-[20px] w-[20px]" />
                          </button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </Show>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
