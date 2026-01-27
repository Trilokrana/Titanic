import { formatNumber } from "@/utils/functions";
import { cn } from "@/utils/cn";
import moment from "moment";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import Button from "../Customized/Button";
import { Badge, Checkbox, Spin, Tooltip } from "antd";
import styled from "styled-components";
import React, { useState } from "react";
import Axios from "@/utils/axios";
import Show from "../Others/Show";
import { LoadingOutlined } from "@ant-design/icons";

const StyledCheckbox = styled(Checkbox)`
  .ant-checkbox-inner {
    border-color: #c4c4c4 !important;
  }
  .ant-checkbox-checked .ant-checkbox-inner {
    border-color: #4c4cc3 !important;
  }
`;

let Columns = [
  { name: "", key: "Select", colClass: "px-6 w-[80px] text-center" },
  {
    name: "Date",
    key: "Date",
    colClass: "px-6 text-left",
  },
  {
    name: "Items",
    key: "Items",
    colClass: "px-6 text-left",
  },
  {
    name: "Product",
    key: "Product",
    colClass: "px-6 text-left",
  },
  {
    name: "Amount",
    key: "Amount",
    colClass: "px-6 text-right",
  },
  {
    name: "Invoice",
    key: "Invoice",
    colClass: "px-6 text-right",
  },
];

interface Order {
  ID: string;
  IS_LINK_PACKAGE: boolean;
  IS_FORENLINK: boolean;
  PACKAGE: string | null;
  IS_PR_PRODUCT: boolean;
  IS_DISAVOW: boolean;
  IS_PRESS_RELEASE: boolean;
  PRODUCT: string | null;
}

interface Invoice {
  ID: string;
  CREATED_AT: string;
  ITEMS_COUNT: number;
  SESSION_ID: string;
  AMOUNT_PAID: number;
  ORDERS: Order[];
}

interface InvoicesTableProps {
  pageSize: number;
  invoices: Invoice[];
  selectedInvoices: string[];
  setSelectedInvoices: (value: any) => void;
}

const StyledBadge = styled(Badge)`
  .ant-badge-count {
    background-color: #f0f0f0;
    color: #000;
    font-size: 11px;
    font-weight: 500;
    padding: 0 4px;
    border-radius: 4px;
  }
`;

const GetProductType: React.FC<{ orders: Order[] }> = ({ orders }) => {
  const more = orders.length - 1;
  let type;

  if (orders[0]?.IS_PR_PRODUCT) {
    type = "Digital PR";
  } else if (orders[0]?.IS_LINK_PACKAGE) {
    type = "Link Package";
  } else if (orders[0]?.IS_FORENLINK) {
    type = "Forenlink";
  } else if (orders[0]?.IS_DISAVOW) {
    type = "Disavow";
  } else if (orders[0]?.IS_PRESS_RELEASE) {
    type = "Press Release";
  } else {
    type = "Contentlinks";
  }

  return more > 0 ? (
    <StyledBadge count={`+${more}`} offset={[20, 6]}>
      <div className="whitespace-nowrap">{type}</div>
    </StyledBadge>
  ) : (
    <div className="whitespace-nowrap">{type}</div>
  );
};

const GetProduct: React.FC<{ order: Order }> = ({ order }) => {
  let name;
  //const { t, lang } = useTranslations("global");
  const t = useTranslations("invoice_table");

  if (order?.IS_PR_PRODUCT) {
    name = `${order.PRODUCT} - ${t("Digital PR")}`;
  } else if (order?.IS_LINK_PACKAGE) {
    // @ts-ignore
    name = `${t("Link Package")} - ${order.PACKAGE}`;
  } else if (order?.IS_FORENLINK) {
    // @ts-ignore
    name = `${t("Forumlink")} - ${order.PACKAGE}`;
  } else if (order?.IS_DISAVOW) {
    name = "Disavow";
  } else if (order?.IS_PRESS_RELEASE) {
    name = "Press Release";
  } else {
    name = `${order.PRODUCT}`;
  }

  return <div className="whitespace-nowrap font-medium">{name}</div>;
};

export default function InvoicesTable({
  pageSize,
  invoices,
  selectedInvoices,
  setSelectedInvoices,
}: InvoicesTableProps) {
  //const { t, lang } = useTranslation("global");
  const t = useTranslations("invoice_table");
  const lang = useLocale();

  const [expandedIndex, setExpandedIndex] = useState<number>(-1);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [loadingInvoiceId, setLoadingInvoiceId] = useState<boolean>(false);

  const handleCheckboxChange = (sessionId: string) => {
    setSelectedInvoices((prev: any) =>
      prev.includes(sessionId)
        ? prev.filter((id: string) => id !== sessionId)
        : [...prev, sessionId]
    );
  };

  const handleRowClick = async (index: number, sessionId: string) => {
    setInvoiceId(null);
    expandedIndex === index ? setExpandedIndex(-1) : setExpandedIndex(index);
    try {
      setLoadingInvoiceId(true);
      const res = await Axios.get(
        `/api/v2/orders/get-invoice-by-session-id?sessionId=${sessionId}&onlyInvoiceId=true`
      );
      setInvoiceId(res.data.invoiceId);
    } catch (error) {
      console.error("Error fetching invoice:", error);
    } finally {
      setLoadingInvoiceId(false);
    }
  };

  const getOrderLink = (orderId: string, item: Order) => {
    if (item.IS_DISAVOW) return `/orders/disavow/${orderId}`;
    if (item.IS_PRESS_RELEASE) return `/orders/press-release/${orderId}`;
    return `/orders/${orderId}`;
  };

  return (
    <div className="relative overflow-x-auto">
      <table className="min-w-full bg-white">
        <thead>
          <tr className="">
            {Columns.map((col) => (
              <th key={col.key} className={`py-3 ${col.colClass}`}>
                {col.key === "Select" ? (
                  <div className="flex items-center justify-center">
                    <StyledCheckbox
                      onChange={(e: any) => {
                        setSelectedInvoices(
                          e.target.checked
                            ? invoices.map((item) => item.SESSION_ID)
                            : []
                        );
                      }}
                    />
                  </div>
                ) : (
                  <>{t(col.name)}</>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {invoices?.map((item, index) => (
            <React.Fragment key={index}>
              <tr
                onClick={() => handleRowClick(index, item.SESSION_ID)}
                className={cn("cursor-pointer hover:bg-gray-50", {
                  "border-b": expandedIndex !== index && index < pageSize - 1,
                })}
              >
                <td className="py-3 px-6 text-center align-middle">
                  <div className="flex items-center justify-center">
                    <StyledCheckbox
                      checked={selectedInvoices?.includes(item.SESSION_ID)}
                      onChange={() => handleCheckboxChange(item.SESSION_ID)}
                      onClick={(e) => e.stopPropagation()}
                      disabled={!item.SESSION_ID}
                    />
                  </div>
                </td>
                <td className="py-3 px-6 text-left">
                  {moment(item.CREATED_AT).format("DD.MM.YYYY")}
                </td>
                <td className="py-3 px-6">{item.ITEMS_COUNT}</td>
                <td className="py-3 px-6">
                  <GetProductType orders={item.ORDERS} />
                </td>
                <td className="py-3 px-6 text-right">
                  <span className="whitespace-nowrap">
                    {formatNumber(item.AMOUNT_PAID, lang, true)} €
                  </span>
                </td>
                <td className="py-3 px-6 text-right flex justify-end">
                  <Button
                    block
                    size="large"
                    type="link"
                    target="_blank"
                    href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v2/orders/get-invoice-by-session-id?sessionId=${item.SESSION_ID}`}
                    className={cn(
                      "text-primary text-14 !p-0 !w-fit font-semibold "
                    )}
                    disabled={!!!item.SESSION_ID}
                  >
                    {t("Download")}
                  </Button>
                </td>
              </tr>
              <Show IF={expandedIndex === index}>
                <tr
                  className={cn("", {
                    "border-b": index < pageSize - 1,
                  })}
                >
                  <td className="!min-w-[80px]"></td>
                  <td colSpan={Columns.length - 1} className="py-6 px-6">
                    {/* Invoice Id */}
                    <div className="flex gap-4">
                      <div className="font-semibold whitespace-nowrap">
                        {t("Invoice ID")}:
                      </div>
                      <div className="flex gap-2 items-center">
                        {loadingInvoiceId ? (
                          <>
                            <Spin
                              indicator={<LoadingOutlined spin />}
                              size="small"
                            />{" "}
                            loading...
                          </>
                        ) : (
                          invoiceId
                        )}
                      </div>
                    </div>
                    {/* Order Ids */}
                    <div className="flex gap-4 mt-2">
                      <div className="font-semibold whitespace-nowrap">
                        {t("Related Orders")}:
                      </div>
                      <div className="flex flex-wrap">
                        {item.ORDERS.map((order, index) => (
                          <React.Fragment key={index}>
                            <Link
                              key={index}
                              href={getOrderLink(order.ID, order)}
                              passHref
                            >
                              <span className="text-primary font-medium  whitespace-nowrap">
                                {order.ID}
                              </span>
                            </Link>
                            {index < item.ORDERS.length - 1 && ",\u00A0 \u00A0"}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                    {/* Products */}
                    <div className="flex gap-4 mt-2">
                      <div className="font-semibold whitespace-nowrap">
                        {t("Related Products")}:
                      </div>
                      <div className="flex flex-wrap">
                        {item.ORDERS.map((order, index) => (
                          <React.Fragment key={index}>
                            <GetProduct order={order} />
                            {index < item.ORDERS.length - 1 && ",\u00A0 \u00A0"}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </td>
                </tr>
              </Show>
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
