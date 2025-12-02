import {
  CheckSquareIcon,
  ClockIcon2,
  CloseHexagonIcon,
  CopyIcon,
  ExportIcon,
  InfoCircleIcon,
  WarningIcon,
} from "@/components/Icons";
import { IOrder } from "@/types/order";
import { formatNumber, truncate } from "@/utils/functions";
import { message, Tooltip as AntTooltip } from "antd";
import clsx from "clsx";
import copy from "copy-to-clipboard";
import { Table, Tooltip } from "flowbite-react";
import moment from "moment";
import { useTranslations,useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import Ratings from "../Customized/Ratings";
import { TableBody, TableCell } from "./OrdersTable.style";
import Button from "../Customized/Button";
import AdminPrCustomizeModal from "../Modals/OrderFlow/AdminPrCustomizeModal";
import { useState } from "react";

interface ExpandableRowProps {
  index: number;
  order: IOrder;
  expanded: boolean;
  isAdmin?: boolean;
  onCustomize: (order: IOrder) => void;
  onExpand: (index: number) => void;
  handleEKDC: (order: IOrder) => void;
  onStatusChange: () => void;
}

export default function ExpandableRow({
  order,
  index,
  expanded,
  isAdmin,
  onCustomize,
  onExpand,
  handleEKDC,
  onStatusChange,
}: ExpandableRowProps) {
  const { t, lang } = useTranslation("global");
  const [showAdminPrCustomizeModal, setShowAdminPrCustomizeModal] =
    useState(false);

  const handleCopy = (content: string) => () => {
    try {
      copy(content);
      message.success(`${t("COPIED")}`);
    } catch (error) {
      console.log(error);
    }
  };

  const getPrice = (order: IOrder) => {
    if (order.AAD_PRICE > 0) {
      return +(order.AAD_PRICE ?? 0);
    }

    return +((order.PRICE ?? 0) + (order.EXTRAS_PRICE ?? 0));
  };

  const OrderDetails = () => (
    <div className="grid gap-4 text-content">
      <div className="grid grid-cols-2 gap-4 text-16">
        <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
          <div className="px-3 w-[140px] border-r-3 border-secondary flex justify-between items-center">
            <div className="text-14 font-semibold">{t("Target link")}</div>
            <Tooltip
              content={t("Which URL do you want your backlink to link to?")}
              placement="top-start"
              theme={{
                base: "absolute inline-block z-10 rounded-lg py-2 px-3 text-14 font-semibold shadow-s bg-[rgba(26,39,66,0.80)]",
                arrow: {
                  base: "absolute z-10 h-2 w-2 tooltip-arrow",
                },
              }}
            >
              <InfoCircleIcon />
            </Tooltip>
          </div>
          <div className="px-3 flex flex-1 items-center justify-between">
            <div className="font-normal">
              {truncate(order.TARGET_LINK, isAdmin ? 45 : 25)}
            </div>

            <button onClick={handleCopy(order.TARGET_LINK)}>
              <CopyIcon />
            </button>
          </div>
        </div>
        <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
          <div className="px-3 w-[140px] border-r-3 border-secondary flex justify-between items-center">
            <div className="text-14 font-semibold">{t("Anchor text")}</div>
            <Tooltip
              content={t("What should the linked keyword be?")}
              placement="top-start"
              theme={{
                base: "absolute inline-block z-10 rounded-lg py-2 px-3 text-14 font-semibold shadow-s bg-[rgba(26,39,66,0.80)]",
                arrow: {
                  base: "absolute z-10 h-2 w-2 tooltip-arrow",
                },
              }}
            >
              <InfoCircleIcon />
            </Tooltip>
          </div>
          <div className="px-3 flex flex-1 items-center justify-between">
            <div className="font-normal">{order.ANCHOR_TEXT}</div>

            <button onClick={handleCopy(order.ANCHOR_TEXT)}>
              <CopyIcon />
            </button>
          </div>
        </div>
        <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
          <div className="px-3 w-[140px] border-r-3 border-secondary flex justify-between items-center">
            <div className="text-14 font-semibold">{t("Headline")}</div>
            <Tooltip
              content={t(
                "Name a topic for the text in which your link will be placed"
              )}
              placement="top-start"
              theme={{
                base: "absolute inline-block z-10 rounded-lg py-2 px-3 text-14 font-semibold shadow-s bg-[rgba(26,39,66,0.80)]",
                arrow: {
                  base: "absolute z-10 h-2 w-2 tooltip-arrow",
                },
              }}
            >
              <InfoCircleIcon />
            </Tooltip>
          </div>
          <div className="px-3 flex flex-1 items-center justify-between">
            <div className="font-normal">
              {truncate(order.ARTICLE_HEADLINE, isAdmin ? 45 : 25)}
            </div>
            <button onClick={handleCopy(order.ARTICLE_HEADLINE)}>
              <CopyIcon />
            </button>
          </div>
        </div>

        <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
          <div className="px-3 w-[150px] border-r-3 border-secondary flex justify-between items-center">
            <div className="text-14 font-semibold">{t("Comments")}</div>
            <Tooltip
              content={t(
                "Name a topic for the text in which your link will be placed"
              )}
              placement="top-start"
              theme={{
                base: "absolute inline-block z-10 rounded-lg py-2 px-3 text-14 font-semibold shadow-s bg-[rgba(26,39,66,0.80)]",
                arrow: {
                  base: "absolute z-10 h-2 w-2 tooltip-arrow",
                },
              }}
            >
              <InfoCircleIcon />
            </Tooltip>
          </div>
          <div className="px-3 flex flex-1 items-center justify-between">
            <div className="font-normal">
              {order.ADDITIONAL_INFORMATION
                ? truncate(order.ADDITIONAL_INFORMATION, isAdmin ? 45 : 25)
                : "N/A"}
            </div>
            <button onClick={handleCopy(order.ADDITIONAL_INFORMATION)}>
              <CopyIcon />
            </button>
          </div>
        </div>
      </div>

      <div
        className={clsx("grid gap-5", {
          "grid-cols-1": order.STATUS !== "FINISHED",
          "grid-cols-2": order.STATUS === "FINISHED",
        })}
      >
        <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
          <div className="px-3 w-[140px] border-r-3 border-secondary flex justify-between items-center">
            <div className="text-14 font-semibold">{t("Backlink")}</div>
            <Tooltip
              content={t("Here you can find the booked backlink")}
              placement="top-start"
              theme={{
                base: "absolute inline-block z-10 rounded-lg py-2 px-3 text-14 font-semibold shadow-s bg-[rgba(26,39,66,0.80)]",
                arrow: {
                  base: "absolute z-10 h-2 w-2 tooltip-arrow",
                },
              }}
            >
              <InfoCircleIcon />
            </Tooltip>
          </div>
          <div className="px-3 flex flex-1 items-center justify-between">
            <div className="font-normal flex-1">
              {order.ORDER_BACKLINK
                ? truncate(order.ORDER_BACKLINK, isAdmin ? 45 : 25)
                : "N/A"}
            </div>

            <a target="_blank" href={order.ORDER_BACKLINK}>
              <ExportIcon stroke="#475467" className="h-[16px] w-[16px] mr-4" />
            </a>
            <button
              disabled={!order.ORDER_BACKLINK?.length}
              onClick={handleCopy(order.ORDER_BACKLINK)}
            >
              <CopyIcon />
            </button>
          </div>
        </div>

        {order.STATUS === "FINISHED" && (
          <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
            <div className="px-3 w-[140px] border-r-3 border-secondary flex justify-between items-center">
              <div className="text-14 font-semibold">{t("Rating")}</div>
            </div>
            {order.FEEDBACK?.ID ? (
              <div className="px-3 flex flex-1 items-center justify-between">
                <Ratings
                  rating={order.FEEDBACK?.RATING ?? 0}
                  starClasses={
                    "h-[16px!important] w-[16px!important] mr-[0.5rem!important]"
                  }
                />
              </div>
            ) : (
              <div className="px-3 flex flex-1 items-center justify-between cursor-pointer">
                N/A
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <AdminPrCustomizeModal
        show={showAdminPrCustomizeModal}
        onClose={() => setShowAdminPrCustomizeModal(false)}
        order={order}
        onStatusChange={() => onStatusChange()}
      />
      <TableBody
        className={clsx({
          active: expanded,
        })}
      >
        <Table.Row
          onClick={() => {
            if (expanded) {
              onExpand(-1);
            } else {
              onExpand(index);
            }
          }}
        >
          {isAdmin && (
            <TableCell>
              <span className="whitespace-nowrap">{order.ID}</span>
            </TableCell>
          )}

          <TableCell>{moment(order.CREATED_AT).format("DD.MM.YYYY")}</TableCell>
          <TableCell className="whitespace-nowrap">
            {formatNumber(+order.PRICE, lang, true)} €
          </TableCell>
          <TableCell className="whitespace-nowrap">
            {!!order.EXTRAS_PRICE && order.EXTRAS_PRICE > 0
              ? `${formatNumber(+order.EXTRAS_PRICE, lang, true)} €`
              : " -"}
          </TableCell>
          <TableCell className="whitespace-nowrap">
            <AntTooltip
              className="w-[240px] whitespace-normal"
              title="AAD: After All Deductions Price (Stripe fees, discounts, etc). Simply, the precise amount we received for the order. This includes the extras price too."
            >
              {formatNumber(+order.AAD_PRICE, lang, true)} €
            </AntTooltip>
          </TableCell>
          <TableCell className="whitespace-nowrap">
            <div
              className="cursor-pointer select-none"
              onDoubleClick={(e) => {
                handleEKDC(order);
                e.preventDefault();
              }}
            >
              {order.EK > 0 ? `${formatNumber(+order.EK, lang, true)} €` : " -"}
            </div>
          </TableCell>
          <TableCell className="whitespace-nowrap">
            <AntTooltip
              className="w-[240px] whitespace-normal"
              open={order.AAD_PRICE > 0 && order.EK > 0 ? undefined : false}
              title={`Calculated based off the AAD Price: ${order.AAD_PRICE} €`}
            >
              {order.EK > 0
                ? `${formatNumber(getPrice(order) - +order.EK, lang, true)} €`
                : " -"}
            </AntTooltip>
          </TableCell>
          <TableCell className="whitespace-nowrap">
            <AntTooltip
              className="w-[240px] whitespace-normal"
              open={order.AAD_PRICE > 0 && order.EK > 0 ? undefined : false}
              title={`Calculated based off the AAD Price: ${order.AAD_PRICE} €`}
            >
              {order.EK > 0
                ? `${Math.round(
                    ((getPrice(order) - +order.EK) / getPrice(order)) * 100
                  )}%`
                : " -"}
            </AntTooltip>
          </TableCell>

          <TableCell>
            <Link
              href={
                isAdmin
                  ? `/admin/products?search=${order.PRODUCT}`
                  : `/contentlinks?search=${order.PRODUCT}`
              }
              className="flex items-center"
            >
              <ExportIcon
                stroke="#475467"
                className="h-[18px] w-[18px] min-h-[18px] min-w-[18px] mr-2"
              />
              {order.PRODUCT}
            </Link>
          </TableCell>
          {!isAdmin && (
            <TableCell>
              {!!order.PROJECT ? (
                <Link
                  href={`/projects/${order.PROJECT}`}
                  className="flex items-center"
                >
                  <ExportIcon
                    stroke="#475467"
                    className="h-[18px] w-[18px] min-h-[18px] min-w-[18px] mr-2"
                  />
                  {order.PROJECT}
                </Link>
              ) : (
                "—"
              )}
            </TableCell>
          )}
          {isAdmin && (
            <TableCell>
              <Link
                href={`/admin/customers?search=${order.customers?.EMAIL}`}
                className="flex items-center"
              >
                <ExportIcon
                  stroke="#475467"
                  className="h-[18px] w-[18px] min-h-[18px] min-w-[18px] mr-2"
                />
                {order.customers?.EMAIL}
              </Link>
            </TableCell>
          )}
          <TableCell>
            {order.DUE_ON === "today" ? t("ASAP") : order.DUE_ON}
          </TableCell>
          <TableCell>
            <div className="statuses flex items-center gap-3">
              {/* {order.STATUS === "CUSTOMIZED" ? (
              <button className="w-[170px] h-[38px] text-14 rounded-lg font-semibold flex justify-center items-center bg-[#ECFDF3] text-[#067647]">
                <CheckSquareIcon className="h-[18px] w-[18px] mr-1.5" />
                Abgeschlossen
              </button>
            ) : */}
              {order.STATUS === "CANCELLED" ? (
                <button className="w-[170px] h-[38px] text-14 rounded-lg font-semibold flex justify-center items-center bg-secondary text-gray-700">
                  <CloseHexagonIcon className="h-[18px] w-[18px] mr-1.5" />
                  {t("Cancellation/Rejected")}
                </button>
              ) : order.STATUS === "PROCEEDING" ||
                order.STATUS === "CUSTOMIZED" ? (
                <button className="w-[170px] h-[38px] text-14 rounded-lg font-semibold flex justify-center items-center bg-indigo-50 text-indigo-700">
                  <ClockIcon2 className="h-[18px] w-[18px] mr-1.5" />
                  {t("In Process")}
                </button>
              ) : order.STATUS === "FINISHED" ? (
                <button className="w-[170px] h-[38px] text-14 rounded-lg font-semibold flex justify-center items-center bg-[#ECFDF3] text-[#067647]">
                  <CheckSquareIcon className="h-[18px] w-[18px] mr-1.5" />
                  {t("Completed")}
                </button>
              ) : (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    onCustomize(order);
                  }}
                  className="w-[170px] h-[38px] text-14 rounded-lg font-semibold flex justify-center items-center bg-[#FEF3F2] text-[#B42318]"
                >
                  <WarningIcon className="h-[18px] w-[18px] mr-1.5" />
                  {t("Personalize!")}
                </button>
              )}
              <button
                className={clsx(
                  "chevron-icon w-[38px] h-[38px] text-14 rounded-lg font-semibold flex justify-center items-center bg-secondary",
                  {
                    "bg-gray-100": !expanded,
                    "active bg-white": expanded,
                  }
                )}
              >
                <svg
                  width={14}
                  height={8}
                  viewBox="0 0 14 8"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1.41016 0.84375L6.99932 6.41708L12.5885 0.84375"
                    stroke="#475467"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </TableCell>
          {/* PR Product Customize Button */}
          {isAdmin &&
            !!order?.PR_PRODUCT_ID &&
            order.DETAILS?.[0]?.STATUS !== "CUSTOMIZED" &&
            order.DETAILS?.[0]?.STATUS !== "CANCELLED" && (
              <TableCell>
                <Button
                  type="primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAdminPrCustomizeModal(true);
                  }}
                >
                  Customize
                </Button>
              </TableCell>
            )}
          {/* ------------------------------- */}
        </Table.Row>
        <Table.Row>
          <TableCell style={{ padding: "0" }} colSpan={isAdmin ? 9 : 6}>
            <div
              style={{ transition: "all .2s" }}
              className={clsx("max-h-0 overflow-hidden", {
                "max-h-[400px]": expanded,
              })}
            >
              <div className="p-[18px]">
                {order.STATUS === "PLACED" ? (
                  <button
                    onClick={() => onCustomize(order)}
                    className="w-full h-[40px] text-16 rounded-xl font-semibold flex justify-center items-center bg-[#C34B4B] text-white"
                  >
                    {t("Click here to submit personilzation")}{" "}
                  </button>
                ) : order.STATUS === "CANCELLED" ? (
                  <button className="w-full min-h-[40px] py-2 px-2 text-16 rounded-xl font-semibold flex justify-center items-center bg-[#1A2742] text-white">
                    {t(
                      "We are sorry to inform you that the publisher has rejected your order. Your payment has already been refunded."
                    )}
                  </button>
                ) : order.STATUS === "PROCEEDING" ? (
                  <div>
                    <div className="mb-5 bg-white rounded-xl px-14 py-6 flex flex-col items-center justify-center">
                      {/*  */}

                      <ol className="flex items-center w-full max-w-[800px]">
                        <li className="flex w-full items-center text-blue-600 dark:text-blue-500 after:content-[''] after:w-full after:border-b after:border-[#4C4CC3] after:border-[2px] after:inline-block dark:after:border-blue-800">
                          <span className="flex flex-col items-center justify-center rounded-full dark:bg-blue-800 shrink-0">
                            <svg
                              width={24}
                              height={24}
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M17.0965 7.39162L9.9365 14.3016L8.0365 12.2716C7.6865 11.9416 7.1365 11.9216 6.7365 12.2016C6.3465 12.4916 6.2365 13.0016 6.4765 13.4116L8.7265 17.0716C8.9465 17.4116 9.3265 17.6216 9.7565 17.6216C10.1665 17.6216 10.5565 17.4116 10.7765 17.0716C11.1365 16.6016 18.0065 8.41162 18.0065 8.41162C18.9065 7.49162 17.8165 6.68162 17.0965 7.38162V7.39162Z"
                                fill="#4C4CC3"
                              />
                              <rect
                                x="0.75"
                                y="0.75"
                                width="22.5"
                                height="22.5"
                                rx="11.25"
                                stroke="#4C4CC3"
                                strokeWidth="1.5"
                              />
                            </svg>
                          </span>
                        </li>
                        <li className="flex w-full items-center after:content-[''] after:w-full after:border-b after:border-[2px] after:border-gray-100 after:inline-block dark:after:border-gray-700">
                          <span className="flex items-center justify-center rounded-full dark:bg-blue-800 shrink-0">
                            <span className="p-1.5 rounded-full bg-[#F4EBFF]">
                              <svg
                                width={24}
                                height={24}
                                viewBox="0 0 24 24"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <rect
                                  x="0.75"
                                  y="0.75"
                                  width="22.5"
                                  height="22.5"
                                  rx="11.25"
                                  fill="#F4EBFF"
                                />
                                <circle cx={12} cy={12} r={4} fill="#4C4CC3" />
                                <rect
                                  x="0.75"
                                  y="0.75"
                                  width="22.5"
                                  height="22.5"
                                  rx="11.25"
                                  stroke="#4C4CC3"
                                  strokeWidth="1.5"
                                />
                              </svg>
                            </span>
                          </span>
                        </li>
                        <li className="flex items-center">
                          <span className="flex items-center justify-center rounded-full dark:bg-blue-800 shrink-0">
                            <svg
                              width={24}
                              height={24}
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <rect
                                x="0.75"
                                y="0.75"
                                width="22.5"
                                height="22.5"
                                rx="11.25"
                                fill="#F4EBFF"
                              />
                              <circle cx={12} cy={12} r={4} fill="#4C4CC3" />
                              <rect
                                x="0.75"
                                y="0.75"
                                width="22.5"
                                height="22.5"
                                rx="11.25"
                                stroke="#4C4CC3"
                                strokeWidth="1.5"
                              />
                            </svg>
                          </span>
                        </li>
                      </ol>

                      <div className="w-full max-w-[980px] mt-3 flex justify-between text-content text-center">
                        <div className="w-[200px] text-14 leading-20 ">
                          <div className="text-14 font-semibold">
                            {t("Order")}
                          </div>
                          <div className="font-normal">
                            {t("Payment successful")}
                          </div>
                        </div>
                        <div className="w-[200px] text-14 leading-20 text-[#4C4CC3]">
                          <div className="text-14 font-semibold">
                            {t("In Process")}
                          </div>
                          <div className="font-normal">
                            {t('Order is being processed"')}
                          </div>
                        </div>
                        <div className="w-[200px] text-14 leading-20 ">
                          <div className="text-14 font-semibold">
                            {t("Delivery")}
                          </div>
                          <div className="font-normal">
                            {t("Order published")}
                          </div>
                        </div>
                      </div>
                      {/*  */}
                    </div>

                    <OrderDetails />
                  </div>
                ) : (
                  <OrderDetails />
                )}
              </div>
            </div>
          </TableCell>
        </Table.Row>
      </TableBody>
    </>
  );
}
