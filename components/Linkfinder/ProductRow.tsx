"use client";
import { useShared } from "@/context/SharedContext";
import { useTheme } from "@/components/theme-provider";
import { TRecommendedProduct, TSearchData } from "@/types/search";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import React, { useEffect, useState } from "react";
import Show from "../Others/Show";
import {
  AdultIcon,
  BtcIcon,
  CartIcon,
  CbdIcon,
  DiceIcon,
  LinkIcon,
  TobaccoIcon,
  XCircledIcon,
} from "../Icons";
import {
  ArrowTrendingUpIcon,
  HeartIcon,
  LightBulbIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import {
  addToProjectFav,
  formatNumber,
  isProjectFavorite,
  hasRolePermission,
} from "@/utils/functions";
import Button from "../Customized/Button";
import Spinner from "@/components/Customized/Spinner";
import LinkfinderTableExpandedRow from "../Others/LinkfinderTableExpandedRow";
import { Popover, Tag, Tooltip } from "antd";

type RenderExplcitTopicsProps = {
  EXPLICIT_SUBJECTS: string[];
};

const RenderExplcitTopics = ({
  EXPLICIT_SUBJECTS,
}: RenderExplcitTopicsProps) => {
  const t = useTranslations("global");
  const lang = useLocale();
  return (
    <div className="flex items-center gap-3">
      <Tooltip
        placement="top"
        title={t("Gambling/Casino")}
        color="#475467"
        styles={{
          body: {
            padding: "8px 12px",
            color: "#FFFFFF",
          },
        }}
      >
        <DiceIcon
          className={clsx({
            "stroke-[#C5CBD4]": EXPLICIT_SUBJECTS?.includes("Gambling/Casino"),
          })}
        />
      </Tooltip>

      <Tooltip
        placement="top"
        title={t("CBD/Cannabis")}
        color="#475467"
        styles={{
          body: {
            padding: "8px 12px",
            color: "#FFFFFF",
          },
        }}
      >
        <CbdIcon
          className={clsx({
            "stroke-[#C5CBD4]": EXPLICIT_SUBJECTS?.includes("CBD/Cannabis"),
          })}
        />
      </Tooltip>

      <Tooltip
        placement="top"
        title={t("Tobacco/Vape")}
        color="#475467"
        styles={{
          body: {
            padding: "8px 12px",
            color: "#FFFFFF",
          },
        }}
      >
        <TobaccoIcon
          className={clsx({
            "stroke-[#C5CBD4]": EXPLICIT_SUBJECTS?.includes("Tobacco/Vape"),
          })}
        />
      </Tooltip>

      <Tooltip
        placement="top"
        title={t("Crypto/Forex")}
        color="#475467"
        styles={{
          body: {
            padding: "8px 12px",
            color: "#FFFFFF",
          },
        }}
      >
        <BtcIcon
          className={clsx({
            "stroke-[#C5CBD4]": EXPLICIT_SUBJECTS?.includes("Crypto/Forex"),
          })}
        />
      </Tooltip>

      <Tooltip
        placement="top"
        title={t("Adult/Dating")}
        color="#475467"
        styles={{
          body: {
            padding: "8px 12px",
            color: "#FFFFFF",
          },
        }}
      >
        <div>
          <AdultIcon
            stroke={
              EXPLICIT_SUBJECTS?.some((subject: string) =>
                ["EROTIC", "Adult/Dating"].includes(subject)
              )
                ? "#C5CBD4"
                : "#475467"
            }
            fill={
              EXPLICIT_SUBJECTS?.some((subject: string) =>
                ["EROTIC", "Adult/Dating"].includes(subject)
              )
                ? "#C5CBD4"
                : "#475467"
            }
          />
        </div>
      </Tooltip>
    </div>
  );
};

const Actions = ({
  isInCart,
  isFav,
  onAdd,
  onRemove,
  onFav,
}: {
  isInCart: boolean;
  isFav: boolean;
  onAdd: () => void;
  onRemove: () => void;
  onFav: (callback: () => void) => void;
}) => {
  const { customer } = useShared();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [favAdding, seFavAdding] = useState(false);

  useEffect(() => {
    if (adding && isInCart) {
      setAdding(false);
    }
  }, [adding, isInCart]);

  useEffect(() => {
    if (removing && !isInCart) {
      setRemoving(false);
    }
  }, [removing, isInCart]);

  return (
    <div
      className="flex items-center gap-[8px]"
      onClick={(e) => e.preventDefault()}
    >
      {hasRolePermission(customer, "MANAGER") && (
        <Button
          type="text"
          className="h-[32px] !w-[32px] dark:hover:bg-[#1E2844] hover:bg-opacity-80"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            seFavAdding(true);
            onFav(() => seFavAdding(false));
          }}
          icon={
            favAdding ? (
              <Spinner size={18} />
            ) : isFav ? (
              <HeartIcon className="fade-in h-[18px] w-[18px] stroke-[#ED52CB]!" />
            ) : (
              <HeartIcon className="h-[18px] w-[18px] stroke-[#94969C]!" />
            )
          }
        />
      )}
      {hasRolePermission(customer, "ADMIN") && (
        <>
          {adding || removing ? (
            <div className="w-[32px] flex items-center justify-center">
              <Spinner size={18} />
            </div>
          ) : isInCart ? (
            <Button
              type="text"
              className="fade-in !border-0 !shadow-none h-[32px] !w-[32px]"
              icon={
                <XCircledIcon className="fade-in h-[18px] w-[18px] stroke-[#c34b4b]!" />
              }
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setRemoving(true);
                onRemove();

                setTimeout(() => {
                  if (adding) {
                    setAdding(false);
                  }
                }, 5000);
              }}
            />
          ) : (
            <Button
              type="text"
              className="h-[32px] w-[32px]! bg-[#3D50EA]! dark:bg-[#E1FF01]! hover:bg-[#3D50EA]! dark:hover:bg-[#E1FF01]! hover:bg-opacity-60!"
              icon={
                <CartIcon className="fade-in h-[16px] w-[16px] stroke-white dark:stroke-[#1E2844] -ml-[1px]" />
              }
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onAdd();
                setAdding(true);

                setTimeout(() => {
                  if (adding) {
                    setAdding(false);
                  }
                }, 5000);
              }}
            />
          )}
        </>
      )}
    </div>
  );
};

const ProductRow = ({
  p,
  data,
  showExplicitOnly,
}: {
  p: TRecommendedProduct;
  data: TSearchData;
  showExplicitOnly?: boolean;
}) => {
  const t = useTranslations("global");
  const lang = useLocale();
  const { cart, updateCart, customer, setCustomer } = useShared();
  const { darkMode } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const showActionsColumn = hasRolePermission(customer, "MANAGER");

  return (
    <>
      <tr
        className="cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-[#232b3a]"
        onClick={() => {
          setExpanded(!expanded);
        }}
      >
        <td
          className={clsx(
            "text-14 font-bold py-[16px] space-y-2 px-[24px] pl-[32px]"
          )}
        >
          <div className="text-14 leading-20 font-bold text-content flex items-start gap-[12px] max-w-[370px]">
            <Link
              target="_blank"
              href={"https://" + p.DOMAIN}
              className="hover:opacity-80 dark:text-white! text-gray-700! hover:underline!"
            >
              {p.DOMAIN}
            </Link>
            <div className="flex gap-1">
              <Show IF={p.IS_COMPETITOR_LINK}>
                <Popover
                  placement="bottom"
                  content={
                    <div className="w-fit text-12 leading-18 normal-case">
                      <div className="font-normal">
                        {p.COMPETITORS_MATCHED?.join(", ")}
                      </div>
                    </div>
                  }
                >
                  <div className="flex gap-[2px] h-5 items-center whitespace-nowrap border border-green-600 bg-green-600 text-white text-10 font-semibold px-1.5 rounded-full">
                    <LinkIcon className="h-[12px] w-[12px] stroke-white" />
                    <span>Competitor Link</span>
                  </div>
                </Popover>
              </Show>
              <Show IF={p.IS_LINKFINDER_SUGGESTION}>
                <Popover
                  placement="bottom"
                  content={
                    <div className="w-[300px] text-12 leading-18 normal-case">
                      <div className="font-normal">
                        {t("LINKFINDER_SUGGESTION_BADGE_TOOLTIP")}
                      </div>
                    </div>
                  }
                >
                  <div className="flex gap-[2px] h-5 items-center whitespace-nowrap border border-orange-500 bg-orange-500 text-white text-10 font-semibold px-1.5 rounded-full">
                    <LightBulbIcon className="h-[12px] w-[12px] stroke-white" />
                    <span>Linkfinder Suggestion</span>
                  </div>
                </Popover>
              </Show>
              <Show IF={p.IS_TOPIC_RELEVANT}>
                <Popover
                  placement="bottom"
                  content={
                    <div className="w-[300px] text-12 leading-18 normal-case">
                      <div className="font-normal">
                        {t("LINKFINDER_TOPIC_RELEVANT_BADGE_TOOLTIP")}
                      </div>
                    </div>
                  }
                >
                  <div className="flex gap-[2px] h-5 items-center whitespace-nowrap border border-blue-600 bg-blue-600 text-white text-10 font-semibold px-1.5 rounded-full">
                    <ArrowTrendingUpIcon className="h-[12px] w-[12px] stroke-white" />
                    <span>Topic Relevant</span>
                  </div>
                </Popover>
              </Show>
            </div>
          </div>
          <div className="text-[13px] leading-20 font-normal text-content dark:text-[#8A8D95] flex gap-2">
            <span> {p.NEW_CATEGORIES}</span>
            <Show IF={!!p.NEW_TAGS?.length}>
              <Popover
                placement="top"
                content={
                  <div className="w-fit text-12 leading-18 normal-case">
                    {p.NEW_TAGS}
                  </div>
                }
              >
                <Tag bordered={false} color={darkMode ? "#2f343f" : "#f0f4f7"}>
                  <span className="text-10 text-content">
                    +{p.NEW_TAGS?.split(",")?.length}
                  </span>
                </Tag>
              </Popover>
            </Show>
          </div>
        </td>
        <td className={clsx("text-14 text-right py-[25px]")}></td>
        <td
          className={clsx(
            "text-14 text-right py-[25px] px-[24px] font-medium text-content"
          )}
        >
          {formatNumber(p.TRAFFIC, lang)}
        </td>
        <td
          className={clsx(
            "text-14 text-right py-[25px] px-[24px] font-medium text-content"
          )}
        >
          {p.DR}
        </td>
        <td
          className={clsx(
            "text-14 text-right py-[25px] px-[24px] font-medium text-content"
          )}
        >
          {formatNumber(p.RL_RATIO, lang)}
        </td>
        <td
          className={clsx(
            "text-14 text-right py-[25px] px-[24px] font-medium text-content"
          )}
        >
          {p.COMPETITORS_MATCHED?.length}
        </td>
        <td
          className={clsx(
            "text-14 text-[#00D722] font-medium text-right py-[25px] px-[24px]"
          )}
        >
          {Math.round(p.POINTS)} %
        </td>
        <td
          className={clsx(
            "text-14 text-right py-[25px] px-[24px] font-medium text-content"
          )}
        >
          <span className="whitespace-nowrap">
            {lang === "de"
              ? `${formatNumber(Math.round(p.PRICE), lang)} €`
              : `€ ${formatNumber(Math.round(p.PRICE), lang)}`}
          </span>
        </td>
        <Show IF={showExplicitOnly}>
          <td
            className={clsx(
              "text-14 text-right py-[25px] px-[24px] font-bold text-content dark:text-[#6B6B6C]"
            )}
          >
            <RenderExplcitTopics
              EXPLICIT_SUBJECTS={p.EXPLICIT_SUBJECTS_TEMP?.split(", ")}
            />
          </td>
        </Show>

        <Show IF={showActionsColumn}>
          <td className={clsx("py-[25px] pl-[24px] pr-[16px]")}>
            <Actions
              onFav={(callbck) => {
                addToProjectFav(data.PROJECT, p.DOMAIN, customer, (res) => {
                  if (Array.isArray(res.data?.data?.[0]?.PROJECT_FAVORITES)) {
                    setCustomer({
                      ...customer,
                      PROJECT_FAVORITES: res.data?.data?.[0]?.PROJECT_FAVORITES,
                    });
                  }
                  callbck();
                });
              }}
              isFav={isProjectFavorite(data.PROJECT, p.DOMAIN, customer)}
              isInCart={
                cart.ITEMS?.filter((i) => i.PRODUCT === p.DOMAIN)?.length > 0
              }
              onAdd={() => {
                updateCart("ADD", [
                  {
                    PRODUCT: p.DOMAIN,
                    //   LINKFINDER_ID: data.ID,
                    LINKFINDER_SEARCH_ID: data.ID,
                    EXPLICIT_CONTENT: showExplicitOnly,
                  },
                ]);
              }}
              onRemove={() => {
                updateCart("REMOVE", [{ PRODUCT: p.DOMAIN }]);
              }}
            />
          </td>
        </Show>
      </tr>
      <tr className={clsx({ hidden: !expanded })}>
        <td
          colSpan={
            showExplicitOnly
              ? showActionsColumn
                ? 10
                : 9
              : showActionsColumn
                ? 9
                : 8
          }
          className="border-b border-[#E5E7EB] dark:border-[#FFFFFF1A] px-[32px] pb-[24px]"
        >
          <LinkfinderTableExpandedRow
            data={{ record: p, expanded, section: "ALL" }}
          />

          <div className={clsx({ hidden: !p.COMPETITORS_MATCHED?.length })}>
            <div className="mt-[18px] flex items-center gap-[8px]">
              <div className="text-14 text-[#8A8D95] font-semibold">
                {p.COMPETITORS_MATCHED?.length}{" "}
                {t("Competitors have this Link already")}:
              </div>
              <div className="text-[#156EF6]">
                {p.COMPETITORS_MATCHED.map((tc, i, arr) => (
                  <React.Fragment key={tc}>
                    <Link
                      target="blank"
                      href={"https://" + tc}
                      className={"inline text-14 leading-24"}
                    >
                      {tc}
                    </Link>
                    {i + 1 < arr?.length && ", "}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </td>
      </tr>
    </>
  );
};

export default ProductRow;
