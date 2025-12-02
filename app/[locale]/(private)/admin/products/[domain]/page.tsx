"use client";

import { ArrowLeftCircleIcon, SettingsIcon } from "@/components/Icons";
import AdminCompetitorsView from "@/components/Others/AdminCompetitorsView";
import AdminProductAvailibilityView from "@/components/Others/AdminProductAvailibilityView";
import AdminProductOrderHistoryView from "@/components/Others/AdminProductOrderHistoryView";
import BasicMeta from "@/components/Others/BasicMeta";
import IUProtected from "@/components/Others/IUProtected";
import Show from "@/components/Others/Show";
import { IProduct } from "@/types/product";
import Axios from "@/utils/axios";
import { formatNumber } from "@/utils/functions";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import { Empty, message } from "antd";
import clsx from "clsx";
import { Spinner } from "flowbite-react";
import moment from "moment";
import { Link } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/Customized/Button";

export default function AdminProductDetailsPage() {
  const t = useTranslations("AdminProductDetails");
  const params = useSearchParams();
  const domain = params.get("domain");

  const [loading, setLoading] = useState<boolean>(true);
  const [productDetails, setProductDetails] = useState<IProduct | null>(null);
  const [productLogs, setProductLogs] = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/product-management/get-product-details",
        {
          domain,
        },
      );
      setProductDetails(res.data?.productDetails);
      setProductLogs(res.data?.productLogs?.[0]);
    } catch (error: any) {
      return message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <BasicMeta title={t("metaTitle")} />
      <div className="flex flex-col gap-8 max-w-[1600px] mx-auto">
        <Show IF={loading}>
          <div className="h-[160px] w-full flex justify-center items-center bg-white border rounded-lg">
            <Spinner />
          </div>
        </Show>
        <Show IF={!loading && !productDetails}>
          <div className="h-[160px] w-full flex justify-center items-center bg-white border rounded-lg">
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          </div>
        </Show>
        <Show IF={!loading && !!productDetails && !!productDetails.DOMAIN}>
          <div className="flex flex-col mb-4">
            <div className="flex gap-2 justify-between items-start pb-6 border-b border-gray-300 border-solid ">
              <div className="flex items-end gap-8">
                <div className="flex flex-col whitespace-nowrap">
                  <div className="flex gap-1 py-1 text-xs font-medium leading-5 text-gray-500">
                    <div className="flex-auto">
                      {t("fields.id")}: {productDetails?.ID}
                    </div>
                  </div>
                  <div className="flex gap-2 items-center mt-1 text-2xl font-semibold leading-7 text-gray-900">
                    <div
                      className={clsx(
                        "shrink-0 self-stretch my-auto w-2 h-2 rounded-full",
                        {
                          "bg-green-500": productDetails?.AVAILABLE,
                          "bg-red-500": !productDetails?.AVAILABLE,
                        },
                      )}
                    />
                    <div className="self-stretch">{productDetails?.DOMAIN}</div>
                    <a target="_blank" href={productDetails?.DOMAIN || ""}>
                      <ArrowTopRightOnSquareIcon className="w-5 stroke-[2px] mt-0.5 stroke-gray-900" />
                    </a>
                  </div>
                </div>
                <div className="flex gap-4 items-center">
                  <Link href="/admin/products">
                    <Button
                      icon={
                        <ArrowLeftCircleIcon className="w-4 h-4 stroke-gray-500" />
                      }
                    >
                      {t("back")}
                    </Button>
                  </Link>
                  <IUProtected permissions={["PRODUCTS-ALL-manage"]}>
                    <Link
                      href={`/admin/products/${domain}/edit`}
                      className="flex items-center gap-1.5 text-sm font-semibold leading-5 text-indigo-700 whitespace-nowrap"
                    >
                      <Button
                        type="primary"
                        icon={<SettingsIcon className="!stroke-white w-4" />}
                      >
                        {t("edit")}
                      </Button>
                    </Link>
                  </IUProtected>
                </div>
              </div>

              <div className="flex gap-0 pl-7 font-medium text-sm">
                <div className="flex flex-col justify-center pr-2 border-r border-gray-300 border-solid">
                  <div className="self-start ml-5 text-gray-400 max-md:ml-2.5">
                    {t("fields.added")}
                  </div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.CREATED_AT
                      ? moment(productDetails?.CREATED_AT).format("DD MMM YY")
                      : " -"}
                  </div>
                </div>
                <div className="flex flex-col justify-center px-2">
                  <div className="text-gray-400">{t("fields.updated")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.CREATED_AT
                      ? moment(productDetails?.LAST_UPDATED_AT).format(
                          "DD MMM YY",
                        )
                      : " -"}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-between mt-4 w-full text-sm leading-5 max-md:flex-wrap max-md:max-w-full">
              <div className="flex gap-1 max-md:flex-wrap">
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.price")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.PRICE
                      ? `${formatNumber(productDetails?.PRICE, "en")} €`
                      : "-"}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium border-r border-gray-300 border-solid">
                  <div className="text-gray-400">
                    {t("fields.explicitPrice")}
                  </div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.EXPLICIT_PRICE
                      ? `${formatNumber(
                          productDetails?.EXPLICIT_PRICE,
                          "en",
                        )} €`
                      : "-"}
                  </div>
                </div>
                <div className="flex flex-col justify-center self-start pr-6 pl-1 font-medium text-gray-400 whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.country")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.COUNTRY ? (
                      <span>{productDetails?.COUNTRY}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center self-start pr-6 pl-1 font-medium text-gray-400 whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.language")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.LANGUAGE ? (
                      <span>{productDetails?.LANGUAGE}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.da")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.DA ? (
                      <span>{productDetails?.DA}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.dr")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.DR ? (
                      <span>{productDetails?.DR}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.rd")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.RD ? (
                      <span>{productDetails?.RD}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.ld")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.LD ? (
                      <span>{productDetails?.LD}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.rlRatio")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.RL_RATIO ? (
                      <span>{productDetails?.RL_RATIO}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.si")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.SI ? (
                      <span>{productDetails?.SI}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.tf")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.TF ? (
                      <span>{productDetails?.TF}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.ss")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.SS ? (
                      <span>{productDetails?.SS}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.traffic")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.TRAFFIC ? (
                      <span>{productDetails?.TRAFFIC}</span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-r border-gray-300 border-solid">
                  <div className="text-gray-400">{t("fields.sale")}</div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.SALE ? `${productDetails?.SALE} %` : "-"}
                  </div>
                </div>
                <div className="flex flex-col justify-center pr-6 pl-1 font-medium whitespace-nowrap border-gray-300 border-solid">
                  <div className="text-gray-400">
                    {t("fields.explicitSale")}
                  </div>
                  <div className="mt-1 text-slate-600">
                    {productDetails?.EXPLICIT_SALE
                      ? `${productDetails?.EXPLICIT_SALE} %`
                      : "-"}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col mt-8">
              <div className="space-y-2 text-sm leading-5 max-md:flex-wrap max-md:max-w-full">
                <div>{t("fields.categories")}</div>
                <div className="text-gray-400">
                  {productDetails?.NEW_CATEGORIES ?? "-"}
                </div>
                <div>{t("fields.explicitCategories")}</div>
                <div className="text-gray-400">
                  {productDetails?.EXPLICIT_SUBJECTS_TEMP ?? "-"}
                </div>
                <div>{t("fields.tags")}</div>
                <div className="text-gray-400">
                  {productDetails?.NEW_CATEGORIES ?? "-"}
                </div>
                <div>{t("fields.lastEditedColumn")}</div>
                <div className="text-gray-400">
                  {productLogs?.CHANGED_COLUMN ?? "-"}
                </div>
                <div>{t("fields.previousValue")}</div>
                <div className="text-gray-400">
                  {productLogs?.PREVIOUS_VALUE ?? "-"}
                </div>
                <div>{t("fields.newValue")}</div>
                <div className="text-gray-400">
                  {productLogs?.NEW_VALUE ?? "-"}
                </div>
              </div>
            </div>
            <div className="flex gap-12 mt-8">
              <div className="space-y-2 text-sm leading-5 max-md:flex-wrap max-md:max-w-full">
                <div>{t("fields.notesEn")}</div>
                <Show IF={!!!productDetails?.PRODUCT_NOTE_ENGLISH?.length}>
                  <span className="text-gray-400">-</span>
                </Show>
                <ul className="list-disc list-inside">
                  {productDetails?.PRODUCT_NOTE_ENGLISH?.map((item, i) => (
                    <li className="text-gray-400" key={i}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2 text-sm leading-5 max-md:flex-wrap max-md:max-w-full">
                <div>{t("fields.notesDe")}</div>
                <Show IF={!!!productDetails?.PRODUCT_NOTE_GERMAN?.length}>
                  <span className="text-gray-400">-</span>
                </Show>
                <ul className="list-disc list-inside">
                  {productDetails?.PRODUCT_NOTE_GERMAN?.map((item, i) => (
                    <li className="text-gray-400" key={i}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Show>

        {domain && (
          <AdminProductAvailibilityView domain={domain} onReload={fetchData} />
        )}
        {domain && <AdminProductOrderHistoryView domain={domain} />}
        {domain && <AdminCompetitorsView domain={domain} />}
      </div>
    </>
  );
}
