"use client";

import Button from "@/components/Customized/Button";
import ClassyTable from "@/components/Customized/ClassyTable";
import RadioGroup from "@/components/Customized/Radio";
import Search from "@/components/Customized/Search";
import { SearchIcon, TestDownloadIcon, UploadIcon } from "@/components/Icons";
import BasicMeta from "@/components/Others/BasicMeta";
import Axios from "@/utils/axios";
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/20/solid";
import { PlusIcon } from "@heroicons/react/24/outline";
import { Radio, message } from "antd";
import clsx from "clsx";
import { Inter } from "next/font/google";
import { Link } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const inter = Inter({ subsets: ["latin"] });

export default function AdminReProductsPage() {
  const t = useTranslations("AdminReProducts");

  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [pageSize] = useState(50);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const fetchPortfolio = async () => {
    let { data, error, count: total } = await Axios.post(
      "/api/admin/get-portfolio",
      {
        search,
        page,
        pageSize,
      },
    ).then((res) => res.data);

    if (error) {
      // eslint-disable-next-line no-console
      console.log(error);
      return message.error(error.message);
    }

    setCount(total ?? 0);
    setPageCount(Math.ceil((total ?? 0) / pageSize) ?? 0);
    setPortfolio(data);
    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      fetchPortfolio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  useEffect(() => {
    if (!loading) {
      setTimeout(() => {
        setPage(1);
        setLoading(true);
      }, 1000);
    }
  }, [search, loading]);

  return (
    <>
      <BasicMeta title={t("metaTitle")} />
      <div className="bg-white border border-gray-200 rounded-lg shadow-[0px_1px_2px_0px_rgba(16,24,40,0.06),0px_1px_3px_0px_rgba(16,24,40,0.10)]">
        <div className="px-[24px] py-[20px] flex flex-col gap-5">
          <div className="flex justify-between">
            <div className="flex items-end">
              <span className="font-semibold text-gray-900 text-22 leading-[28px]">
                {t("title")}
              </span>

              <div className="ml-3 rounded-xl border text-12 font-medium leading-18 px-[8px] h-[22px] text-[#5655DF] border-[#E9D7FE] bg-[#F9F5FF]">
                {count}/{count} {t("activeProducts")}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Button size="large" icon={<UploadIcon />}>
                {t("import")}
              </Button>
              <Button size="large" icon={<UploadIcon />}>
                {t("export")}
              </Button>

              <Link href="/admin/add-product">
                <Button
                  type="primary"
                  size="large"
                  icon={<PlusIcon className="h-[20px] w-[20px]" />}
                >
                  {t("addProduct")}
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex justify-between">
            <div>
              <RadioGroup size="large" onChange={(e) => e.target.value}>
                <Radio.Button value="large">{t("filterActive")}</Radio.Button>
                <Radio.Button value="default">
                  {t("filterInactive")}
                </Radio.Button>
                <Radio.Button value="small">
                  {t("filterDailyDeals")}
                </Radio.Button>
              </RadioGroup>
            </div>

            <div className="flex items-center gap-4">
              <Search
                size="large"
                prefix={<SearchIcon />}
                placeholder={t("searchPlaceholder")}
                onChange={(val) => setSearch(val.target.value)}
              />

              <Button size="large" icon={<TestDownloadIcon />}>
                {t("competitors")}
              </Button>
            </div>
          </div>
        </div>

        <ClassyTable portfolio={portfolio} />

        <div className="px-[24px] pt-[12px] pb-[16px] flex justify-between">
          <Button
            size="large"
            icon={<ArrowLeftIcon className="h-[20px] w-[20px]" />}
          >
            {t("previous")}
          </Button>

          <div className="flex items-center justify-between gap-[2px]">
            {["1", "2", "3", "...", "8", "9", "10"].map((p) => (
              <Button
                key={p}
                size="large"
                type="text"
                className={clsx(
                  inter.className,
                  "font-[500!important] text-gray-600 w-[40px]",
                  {
                    "bg-gray-50": p === "1",
                  },
                )}
              >
                {p}
              </Button>
            ))}
          </div>

          <Button
            $iconRight
            size="large"
            icon={<ArrowRightIcon className="h-[20px] w-[20px]" />}
          >
            {t("next")}
          </Button>
        </div>
      </div>
    </>
  );
}


