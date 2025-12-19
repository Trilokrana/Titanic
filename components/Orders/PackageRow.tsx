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
import { formatNumber, getProductName, truncate } from "@/utils/functions";
import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { Progress, Tooltip as AntTooltip } from "antd";
import clsx from "clsx";
import copy from "copy-to-clipboard";
import { Table, Tooltip } from "flowbite-react";
import moment from "moment";
import { useTranslations, useLocale } from "next-intl";
import Link from "next/link";
import { TableBody, TableCell } from "./OrdersTable.style";
import Show from "../Others/Show";
import { useMessage } from "@/hooks/useMessage";

interface PackageRowProps {
  index: number;
  order: IOrder;
  expanded: boolean;
  isAdmin?: boolean;
  onExpand: (index: number) => void;
}

export default function PackageRow({
  order,
  index,
  expanded,
  isAdmin,
  onExpand,
}: PackageRowProps) {
  const t = useTranslations("AdminOrders");
  const lang = useLocale();
  const message = useMessage();
  const handleCopy = (content: string) => () => {
    copy(content);
    message.success(`${t("COPIED")}`);
  };

  const getPrice = (order: IOrder) => {
    if (order.AAD_PRICE > 0) {
      return +(order.AAD_PRICE ?? 0);
    }

    return +((order.PRICE ?? 0) + (order.EXTRAS_PRICE ?? 0));
  };

  const OrderDetails = () => {
    return (
      <div className="grid gap-6">
        {order.DETAILS.map((details, index) => (
          <div key={index} className="grid gap-4 text-content">
            <div className="grid grid-cols-2 gap-4 text-16">
              <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
                <div className="px-3 w-[150px] border-r-3 border-secondary flex justify-between items-center">
                  <div className="text-14 font-semibold">
                    {index + 1}. {t("Target link")}
                  </div>
                  <Tooltip
                    content={t(
                      "Which URL do you want your backlink to link to?"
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
                    {truncate(details.TARGET_LINK, isAdmin ? 45 : 25)}
                  </div>

                  <button onClick={handleCopy(details.TARGET_LINK)}>
                    <CopyIcon />
                  </button>
                </div>
              </div>

              {order.IS_LINK_PACKAGE ||
                (order.IS_COMMUNITY_MENTIONS && (
                  <>
                    <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
                      <div className="px-3 w-[150px] border-r-3 border-secondary flex justify-between items-center">
                        <div className="text-14 font-semibold">
                          {order.IS_COMMUNITY_MENTIONS
                            ? t("Brand Name")
                            : t("Anchor text")}
                        </div>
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
                        <div className="font-normal">
                          {details.ANCHOR_TEXT ?? "N/A"}
                        </div>

                        <button onClick={handleCopy(details.ANCHOR_TEXT)}>
                          <CopyIcon />
                        </button>
                      </div>
                    </div>

                    <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
                      <div className="px-3 w-[150px] border-r-3 border-secondary flex justify-between items-center">
                        <div className="text-14 font-semibold">
                          {t("Comments")}
                        </div>
                        <Tooltip
                          content={t(
                            "Additional information or special requests for this backlink"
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
                          {details.ADDITIONAL_INFORMATION
                            ? truncate(
                                details.ADDITIONAL_INFORMATION,
                                isAdmin ? 45 : 25
                              )
                            : "N/A"}
                        </div>
                        <button
                          onClick={handleCopy(details.ADDITIONAL_INFORMATION)}
                        >
                          <CopyIcon />
                        </button>
                      </div>
                    </div>
                  </>
                ))}

              <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
                <div className="px-3 w-[150px] border-r-3 border-secondary flex justify-between items-center">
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
                    {details.ORDER_BACKLINK
                      ? truncate(details.ORDER_BACKLINK, isAdmin ? 45 : 25)
                      : "N/A"}
                  </div>

                  <a target="_blank" href={details.ORDER_BACKLINK}>
                    <ExportIcon
                      stroke="#475467"
                      className="h-[16px] w-[16px] mr-4"
                    />
                  </a>
                  <button
                    disabled
                    onClick={() => handleCopy(details.ORDER_BACKLINK)}
                  >
                    <CopyIcon />
                  </button>
                </div>
              </div>

              <Show IF={order.IS_COMMUNITY_MENTIONS}>
                <>
                  <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
                    <div className="px-3 w-[150px] border-r-3 border-secondary flex justify-between items-center">
                      <div className="text-14 font-semibold">{t("Topic")}</div>
                      <Tooltip
                        content={t(
                          "Here you can find topic entered by customer"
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
                      <div className="font-normal flex-1">
                        {details.ARTICLE_HEADLINE
                          ? truncate(
                              details.ARTICLE_HEADLINE,
                              isAdmin ? 45 : 25
                            )
                          : "N/A"}
                      </div>
                      <button
                        disabled
                        onClick={() => handleCopy(details.ARTICLE_HEADLINE)}
                      >
                        <CopyIcon />
                      </button>
                    </div>
                  </div>

                  <div className="h-[40px] bg-white rounded-lg w-full flex items-strecth">
                    <div className="px-3 w-[150px] border-r-3 border-secondary flex justify-between items-center">
                      <div className="text-14 font-semibold">{t("USPs")}</div>
                      <Tooltip
                        content={t(
                          "Here you can find USPs/Key Messages entered by customer"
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
                      <div className="font-normal flex-1">
                        {details.KEY_MESSAGES
                          ? truncate(details.KEY_MESSAGES, isAdmin ? 45 : 25)
                          : "N/A"}
                      </div>

                      <button
                        disabled
                        onClick={() => handleCopy(details.KEY_MESSAGES)}
                      >
                        <CopyIcon />
                      </button>
                    </div>
                  </div>
                </>
              </Show>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <TableBody
      className={clsx({
        active: expanded,
      })}
    >
      <tr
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
            <span className="whitespace-nowrap">
              {formatNumber(+order.AAD_PRICE, lang, true)} €
            </span>
          </AntTooltip>
        </TableCell>
        <TableCell className="whitespace-nowrap">
          {order.EK > 0 ? `${formatNumber(+order.EK, lang, true)} €` : " -"}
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
          <span className="whitespace-nowrap">{getProductName(order)}</span>
        </TableCell>
        {!isAdmin && <TableCell>—</TableCell>}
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
          <div
            className={clsx("flex items-center gap-2", {
              "min-w-[120px]": isAdmin,
            })}
          >
            <Progress
              strokeColor={
                order?.DETAILS.filter((i) => i.STATUS === "FINISHED").length ===
                order.BACKLINKS_COUNT
                  ? "#4BC34B"
                  : "#067647"
              }
              trailColor="#EAECF0"
              percent={(order?.DETAILS.length / order.BACKLINKS_COUNT) * 100}
              format={(n: any) => (
                <span>
                  <span
                    className={clsx({
                      "text-gray-400":
                        order?.DETAILS.filter((i) => i.STATUS === "FINISHED")
                          .length !== order.BACKLINKS_COUNT,
                    })}
                  >
                    {
                      order?.DETAILS.filter((i) => i.STATUS === "FINISHED")
                        .length
                    }
                  </span>
                  {"/"}
                  <span>{order.BACKLINKS_COUNT}</span>
                </span>
              )}
              size={{ height: 8 }}
            />
          </div>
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
      </tr>
      <tr>
        <TableCell style={{ padding: "0" }} colSpan={isAdmin ? 7 : 6}>
          <div
            style={{ transition: "all .2s" }}
            className={clsx("max-h-0 overflow-hidden", {
              "max-h-[10000px]": expanded,
            })}
          >
            <div className="p-[18px]">
              {order.STATUS === "PLACED" && order.DETAILS.length === 0 ? (
                <button className="w-full h-[40px] text-16 rounded-xl font-semibold flex justify-center items-center bg-[#FEF3F2] text-[#B42318] border border-white">
                  {t("Personalize backlinks")}{" "}
                  <ChevronRightIcon className="h-5 w-5 ml-2" />
                </button>
              ) : order.STATUS === "CANCELLED" ? (
                <button className="w-full min-h-[40px] py-2 px-2 text-16 rounded-xl font-semibold flex justify-center items-center bg-[#1A2742] text-white">
                  {t(
                    "We are sorry to inform you that the publisher has rejected your order. Your payment has already been refunded."
                  )}
                </button>
              ) : (
                <>
                  <OrderDetails />
                  {order.DETAILS.length !== order.BACKLINKS_COUNT && (
                    <button className="mt-8 w-full h-[40px] text-16 rounded-xl font-semibold flex justify-center items-center bg-[#FEF3F2] text-[#B42318] border border-white">
                      {t("Personalize another backlink available from", {
                        a: order.DETAILS.length,
                        b: order.BACKLINKS_COUNT,
                      })}
                      <ChevronRightIcon className="h-5 w-5 ml-2" />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </TableCell>
      </tr>
    </TableBody>
  );
}
