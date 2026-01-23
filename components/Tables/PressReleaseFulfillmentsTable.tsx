import { CheckIcon2 } from "@/components/Icons";
import { truncate } from "@/utils/functions";
import {
  DocumentArrowUpIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { Tooltip } from "antd";
import { cn } from "@/utils/cn";
import copy from "copy-to-clipboard";
import moment from "moment";
import { Link } from "@/i18n/routing";
import { IPressReleaseOrder } from "@/types/press-release";
import IUProtected from "../Others/IUProtected";
import {Table} from "@/components/Customized/Table";
import { useMessage } from "@/hooks/useMessage";

const format = (amount: number) => {
  let str = Number(amount)?.toLocaleString("es-ES", {
    minimumFractionDigits: 2,
  });

  let arr = str.split(",");
  arr[0] = arr[0].toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return arr.join(",");
};

interface DisavowFulfillmentsTableProps {
  selectedOrders: IPressReleaseOrder[];
  onSelectedOrdersChange: (val: IPressReleaseOrder[]) => void;
  orders: IPressReleaseOrder[];
  copyMode: boolean;
  onAction: (action: string, order: IPressReleaseOrder) => void;
  onSort: (col: string) => void;
  activeSortColumn: string;
  status:
    | "ALL"
    | "CUSTOMIZED"
    | "PROCEEDING"
    | "FINISHED"
    | "CANCELLED"
    | string;
}

const Columns = [
  {
    name: "ID",
    key: "ID",
    width: "20%",
  },
  {
    name: "DATE",
    key: "DATE",
    width: "10%",
  },
  {
    name: "PRODUCT",
    key: "PRODUCT",
    width: "35%",
  },
  {
    name: "PROJECT",
    key: "PROJECT",
    width: "35%",
  },
  {
    name: "PRICE",
    key: "PRICE",
    width: "15%",
  },
  {
    name: "CUSTOMER",
    key: "CUSTOMER",
    width: "15%",
  },
  {
    name: "DUE ON",
    key: "DUE ON",
    width: "5%",
  },
  {
    name: "CONTENT_LINK",
    key: "CONTENT_LINK",
    width: "20%",
  },
  {
    name: "REPORT_LINK",
    key: "REPORT_LINK",
    width: "20%",
  },
  {
    name: "STATUS",
    key: "STATUS",
    width: "20%",
  },
];

export default function DisavowFulfillmentsTable({
  selectedOrders,
  onSelectedOrdersChange,
  onAction,
  status,
  orders,
  copyMode,
  onSort,
  activeSortColumn,
}: DisavowFulfillmentsTableProps) {
  const message = useMessage();

  const handleCopy = (label: string, value: string) => {
    if (!copyMode) return;

    copy(value);
    message.success(`Copied ${label}!`);
  };

  // Create table columns
  const tableColumns = Columns.map((col) => {
    const columnKey = col.key || col.name;
    
    const column: any = {
      title: (
        <button className="flex items-center whitespace-nowrap">
          <span className={!!col.key ? "" : "sr-only"}>{col.name}</span>
        </button>
      ),
      key: columnKey,
      width: col.width ?? "auto",
      onHeaderCell: () => ({
        className: `w-[20px] rounded-none cursor-pointer ${
          activeSortColumn === columnKey ? "bg-secondary" : "bg-white"
        }`,
      }),
    };

    // Add render function based on column key
    column.render = (_: any, order: IPressReleaseOrder) => {
      switch (columnKey) {
        case "ID":
          return (
            <div
              onClick={() => handleCopy("Order ID", order.ID)}
              className="whitespace-nowrap cursor-pointer"
            >
              {order.ID}
            </div>
          );
        
        case "DATE":
          return (
            <div
              onClick={() => handleCopy(
                "Order Date",
                moment(order.CREATED_AT).format("DD.MM.YY")
              )}
              className="cursor-pointer"
            >
              {moment(order.CREATED_AT).format("DD.MM.YY")}
            </div>
          );
        
        case "PRODUCT":
          return (
            <div
              onClick={() => handleCopy("PRODUCT", "Press Release")}
              className="cursor-pointer"
            >
              Press Release
            </div>
          );
        
        case "PROJECT":
          return (
            <div
              onClick={() => handleCopy("PROJECT", order.PROJECT ?? "-")}
              className="cursor-pointer"
            >
              {order.PROJECT ?? "-"}
            </div>
          );
        
        case "PRICE":
          return (
            <div
              onClick={() => handleCopy("Price", format(+order.PRICE))}
              className="whitespace-nowrap cursor-pointer"
            >
              {format(+order.PRICE)} €
            </div>
          );
        
        case "CUSTOMER":
          return (
            <div
              onClick={() => handleCopy("Email", order.EMAIL ?? "")}
              className="cursor-pointer"
            >
              {copyMode ? (
                <span className="whitespace-nowrap">{order.EMAIL}</span>
              ) : (
                <Link
                  href={`/admin/customers?search=${order.CUSTOMER_ID}`}
                  className="flex items-center whitespace-nowrap text-gray-700 "
                >
                  {truncate(order.EMAIL, 40)}
                </Link>
              )}
            </div>
          );
        
        case "DUE ON":
          return (
            <div
              onClick={() => handleCopy("DUE ON", "Sofort")}
              className="whitespace-nowrap cursor-pointer"
            >
              Sofort
            </div>
          );
        
        case "CONTENT_LINK":
          return (
            <div
              onClick={() =>
                handleCopy("URL", order.CONTENT_LINK ?? "-")
              }
              className="cursor-pointer"
            >
              {copyMode ? (
                order.CONTENT_LINK ? (
                  truncate(order.CONTENT_LINK, 40)
                ) : (
                  "-"
                )
              ) : order.CONTENT_LINK ? (
                <Link
                  target="_blank"
                  href={order.CONTENT_LINK}
                  className="text-gray-700 hover:underline"
                >
                  {truncate(order.CONTENT_LINK, 40)}
                </Link>
              ) : (
                "-"
              )}
            </div>
          );

        case "REPORT_LINK":
          return (
            <div
              onClick={() =>
                handleCopy("Report URL", order.REPORT_LINK ?? "-")
              }
              className="cursor-pointer"
            >
              {copyMode ? (
                order.REPORT_LINK ? (
                  truncate(order.REPORT_LINK, 40)
                ) : (
                  "-"
                )
              ) : order.REPORT_LINK ? (
                <Link
                  target="_blank"
                  href={order.REPORT_LINK}
                  className="text-gray-700 hover:underline"
                >
                  {truncate(order.REPORT_LINK, 40)}
                </Link>
              ) : (
                "-"
              )}
            </div>
          );
        
        case "STATUS":
          return (
            <div className="flex gap-x-[10px]">
              {/* === ACTION BUTTONS === */}
              <IUProtected permissions={["FULFILLMENTS-ALL-manage"]}>
                <>
                  {(order.STATUS === "CUSTOMIZED" ||
                    order.STATUS === "PROCEEDING") && (
                    <>
                      {order.CONTENT_APPROVED ? (
                        <button
                          onClick={() => onAction("FINISH", order)}
                          className="min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#4BC34B] text-content"
                        >
                          <CheckIcon2 className="h-5 w-5" />
                        </button>
                      ) : !order.CONTENT_APPROVED &&
                        order.CONTENT_LINK?.includes(".") ? (
                        <Tooltip title="Awaiting content approval!">
                          <button
                            disabled
                            className="opacity-60 min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#4BC34B] text-content"
                          >
                            <CheckIcon2 className="h-5 w-5" />
                          </button>
                        </Tooltip>
                      ) : (
                        <Tooltip title="Approve content">
                          <button
                            onClick={() => {
                              if (order.CONTENT_LINK?.length) {
                                return message.info(
                                  "Content already sent!"
                                );
                              }
                              onAction("APPROVE_CONTENT", order);
                            }}
                            className={cn(
                              "min-w-[40px] w-[40px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-primary text-content",
                              {
                                "opacity-60": order.CONTENT_LINK?.length,
                              }
                            )}
                          >
                            <DocumentArrowUpIcon className="h-6 w-6 stroke-white" />
                          </button>
                        </Tooltip>
                      )}
                    </>
                  )}
                </>
              </IUProtected>

              {/* === STATUS / DETAILS BUTTONS === */}
              <>
                {(order.STATUS === "CUSTOMIZED" ||
                  order.STATUS === "PROCEEDING") && (
                  <Tooltip title="View Customisation">
                    <button
                      onClick={() => onAction("DETAILS", order)}
                      className="w-full min-w-[180px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#C34B4B] text-white!"
                    >
                      <ExclamationTriangleIcon className="h-[18px] w-[18px] mr-1.5" />
                      Customized!
                    </button>
                  </Tooltip>
                )}

                {order.STATUS === "FINISHED" && (
                  <button
                    onClick={() => onAction("DETAILS", order)}
                    className="w-full min-w-[230px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-[#4BC34B] text-white!"
                  >
                    <CheckIcon2 className="h-[18px] w-[18px] mr-1.5" />
                    Order Finished
                  </button>
                )}

                {order.STATUS !== "CUSTOMIZED" &&
                  order.STATUS !== "PROCEEDING" &&
                  order.STATUS !== "FINISHED" && (
                    <button className="w-full min-w-[230px] h-[40px] text-16 rounded-lg font-semibold flex justify-center items-center bg-gray-500 text-white!">
                      Order Placed
                    </button>
                  )}
              </>
            </div>
          );
        
        default:
          return <span>-</span>;
      }
    };

    return column;
  });

  return (
    <div className="px-[15px]">
      <Table<IPressReleaseOrder>
        columns={tableColumns}
        data={orders}
        rowKey={(record) => `${record.ID}-${record.CREATED_AT}`}
        loading={false}
        scrollX={true}
        className={cn({ copyMode: copyMode })}
        pagination={false}
      />
    </div>
  );
}