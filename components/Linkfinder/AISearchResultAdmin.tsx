import Button from "@/components/Customized/Button";
import SemiCircleProgressBar from "@/components/Customized/SemiCircleProgressBar";
import {
  ArrowLeftCircleIcon,
  CloudDownloadIcon,
  CopyIcon,
  ExportIcon2,
} from "@/components/Icons";
import { useTheme } from "@/components/theme-provider";
import { Countries } from "@/data/countries";
import { PosCTR } from "@/data/seo";
import { ISearchAiResult } from "@/types/search";
import Axios from "@/utils/axios";
import {
  capitalizeFirstLetter,
  downloadRecommendedProductsCSV,
  extractDomain,
  formatNumber,
  generateBreadcrumbs,
  truncate,
} from "@/utils/functions";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/20/solid";
import { Breadcrumb, Popover, message } from "antd";
import clsx from "clsx";
import copy from "copy-to-clipboard";
import { useLocale, useTranslations } from "next-intl";
import { Inter } from "next/font/google";
import { Link, useRouter, usePathname } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import LinkFinderProductsTableAdmin from "../Tables/LinkFinderProductsTableAdmin";

const inter = Inter({ subsets: ["latin"] });

const SerpTable = styled.table`
  th {
    border-top: 1px solid rgba(var(--color-border-1));
    border-bottom: 1px solid rgba(var(--color-border-1));
  }
  td {
    border-bottom: 1px solid rgba(var(--color-border-1));
  }
`;

interface AiSearchResultProps {
  data: ISearchAiResult;
}

export default function AISearchResultAdmin({ data }: AiSearchResultProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const { darkMode } = useTheme();

  const [expandSerp, setExpandSerp] = useState(false);
  const [expandProducts, setExpandProducts] = useState(false);
  const [visible, setVisible] = useState(false);

  const toggleExpandSerp = () => setExpandSerp(!expandSerp);
  const toggleExpandProducts = () => setExpandProducts(!expandProducts);

  const handleBack = () => {
    let backPath = "";

    const backUrl = searchParams.get("backUrl");
    if (backUrl) {
      backPath = backUrl;
    } else {
      const pathParts = pathname?.split("/");
      pathParts?.pop();
      backPath = pathParts?.join("/") || "/admin/linkfinder";
    }

    router.push(backPath);
  };

  const handleProjectCreate = async () => {
    message.open({
      content: "Loading...",
      key: "loading77",
      type: "loading",
      duration: 0,
    });

    let dataToSend = {
      DOMAIN: extractDomain(data.PROJECT),
    };

    let { error } = await (
      await Axios.post("/api/projects/create", dataToSend)
    ).data;

    message.destroy("loading77");

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }
    message.success(`Project created successfully!`);
  };

  useEffect(() => {
    if (!visible) {
      setVisible(true);
    }
  }, []);

  if (!data.KEYWORD?.length) {
    return <></>;
  }

  return (
    <div
      className={clsx(
        "fade-in transition-common pb-[140px] translate-y-10 opacity-0",
        {
          "!opacity-100 !translate-y-0": visible,
        }
      )}
    >
      <div className="grid grid-cols-6 gap-x-[30px] gap-y-[32px]">
        <div className="col-span-6 pt-[18px] w-full flex items-center">
          <Button
            type="text"
            onClick={handleBack}
            className="p-[10px] bg-transparent border-0 !border-outline-2 hover:bg-[#fff!important]"
            icon={
              <ArrowLeftCircleIcon className="h-[24px] w-[24px] stroke-[#475467]" />
            }
          />

          <div className="px-[32px]">
            <div className="mb-[10px] flex items-center gap-[8px]">
              <img
                src={`https://icon.horse/icon/${data.PROJECT}`}
                className="bg-white bg-opacity-90 h-[28px] w-[28px] p-[5px] rounded-full"
              />
              <div
                className={clsx(
                  "text-20 font-semibold text-content",
                  inter.className
                )}
              >
                {data.PROJECT}
              </div>
            </div>

            {data.TARGET?.length && (
              <Popover
                arrow={false}
                placement="bottomLeft"
                content={
                  <div className="flex items-center">
                    <div className="pr-[10px] font-medium text-content">
                      {truncate(data.TARGET, 50)}
                    </div>
                    <Button
                      type="text"
                      onClick={() => {
                        copy(data.TARGET);
                        message.success("URL copied to clipboard!");
                      }}
                      icon={
                        <CopyIcon className="h-[18px] w-[18px] stroke-content opacity-60 hover:opacity-100" />
                      }
                    />
                    <Button
                      type="text"
                      onClick={() => {
                        let a = document.createElement("a");
                        a.setAttribute("href", data.TARGET);
                        a.setAttribute("target", "_blank");
                        a.click();
                      }}
                      icon={
                        <ExportIcon2 className="h-[15px] w-[15px] stroke-content opacity-60 hover:opacity-100" />
                      }
                    />
                  </div>
                }
              >
                <Breadcrumb
                  rootClassName="text-[#156EF6] cursor-pointer"
                  items={generateBreadcrumbs(data.TARGET)}
                  itemRender={(item) => (
                    <div className="text-14 text-[#156EF6]">{item.title}</div>
                  )}
                />
              </Popover>
            )}
          </div>
        </div>

        <div className="col-span-2 bg-cardBg p-[32px] flex flex-col gap-[24px] rounded-[12px]">
          <div>
            <div className="text-14 leading-24 font-bold text-content">
              {capitalizeFirstLetter(data.KEYWORD)}
            </div>
            <div className="mt-[4px] text-12 leading-20 text-content text-opacity-50">
              Keyword
            </div>
          </div>

          <div>
            <div className="flex items-center gap-[8px]">
              <img
                className="h-[16px] min-w-[16px] w-[16px] rounded-full object-cover border-[1.5px] border-white"
                src={`/assets/svg/flags-icons/${data.REGION.toLowerCase()}.svg`}
              />
              <div className="text-14 leading-24 font-bold text-content">
                {
                  Countries.find(
                    (c) => c.country_code === data.REGION?.toUpperCase()
                  )?.country_name
                }
              </div>
            </div>
            <div className="mt-[4px] text-12 leading-20 text-content text-opacity-50">
              Region
            </div>
          </div>

          <div>
            <div className="text-14 leading-24 font-bold text-content">
              {data.KEYWORD_VOLUME ?? "-"}
            </div>
            <div className="mt-[4px] text-12 leading-20 text-content text-opacity-50">
              Keyword Volume
            </div>
          </div>

          <div>
            <div className="text-14 leading-24 font-bold text-content">
              {data.PROJECT_DR ?? "-"}
            </div>
            <div className="mt-[4px] text-12 leading-20 text-content text-opacity-50">
              Domain Rating
            </div>
          </div>

          <div>
            <div className="text-14 leading-24 font-bold text-content">
              {data.PROJECT_RD ?? "-"}
            </div>
            <div className="mt-[4px] text-12 leading-20 text-content text-opacity-50">
              Referring Domains
            </div>
          </div>

          <div>
            <div className="text-12 leading-24 font-bold text-content">
              Categories
            </div>
            <div className="mt-[16px] flex flex-wrap gap-[8px]">
              {data?.TARGET_CATEGORIES?.split(", ").map((c, i) => (
                <div
                  key={i}
                  className={clsx(
                    "h-[22px] px-[8px] rounded-full border border-[#94969C] text-10 font-semibold text-[#94969C] flex items-center justify-center",
                    inter.className
                  )}
                >
                  {c}
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-12 leading-24 font-bold text-content">
              Tags
            </div>
            <div className="flex flex-wrap gap-y-[4px] gap-x-[8px]">
              {data?.TARGET_TAGS?.split(", ").map((t, i) => (
                <div key={i} className={"text-12 leading-24 text-[#94969C]"}>#{t}</div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-12 leading-24 font-bold text-content">
              Konkurrenten
            </div>
            <div className="text-[#156EF6]">
              {data?.TOP_COMPETITORS?.slice(0, 3).map((tc, i, arr) => (
                <React.Fragment key={i}>
                  <Link
                    target="blank"
                    href={"https://" + tc}
                    className={"inline text-12 leading-24"}
                  >
                    {tc}
                  </Link>
                  {i + 1 < arr?.length && ", "}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-4 grid grid-cols-2 gap-[24px]">
          <div className="col-span-1 bg-cardBg p-[24px] pb-[30px] rounded-[12px] flex justify-center items-center">
            <div className="relative flex justify-center items-center px-[7px]">
              <SemiCircleProgressBar
                progress={
                  data.PROJECT_RANK > 0
                    ? Math.ceil((1 - data.PROJECT_RANK / 30) * 100)
                    : 0
                }
                size={215}
                strokeWidth={20}
                endColor="#156EF6"
                startColor="#156EF6"
                strokeColor={darkMode ? "#0C111D" : "#f0f4f8"}
              />
              <div className="flex flex-col justify-center items-center absolute top-[52px]">
                <div className="text-[48px] text-content font-bold leading-[42px]">
                  {data.PROJECT_RANK ?? "-"}
                </div>
                <div className="mt-[4px] text-14 text-content text-opacity-50 leading-24">
                  Aktuelle Position
                </div>
              </div>
              <div className="text-[9px] text-content text-opacity-50 absolute left-0 -bottom-[20px] w-full flex items-center justify-between">
                <div>30. Platz</div>
                <div>1. Platz</div>
              </div>
            </div>
          </div>

          <div className="col-span-1 bg-cardBg p-[24px] pb-[30px] rounded-[12px] flex justify-center items-center">
            <div className="relative flex justify-center items-center px-[7px]">
              <SemiCircleProgressBar
                progress={
                  data.TARGET_RANK > 0
                    ? Math.ceil((1 - data.TARGET_RANK / 30) * 100)
                    : 0
                }
                size={215}
                strokeWidth={20}
                endColor="#00D722"
                startColor="#00D722"
                strokeColor={darkMode ? "#0C111D" : "#f0f4f8"}
              />
              <div className="flex flex-col justify-center items-center absolute top-[52px]">
                <div className="text-[48px] text-content font-bold leading-[42px] relative">
                  {data.TARGET_RANK ?? "-"}

                  <div
                    className={clsx(
                      "text-[#00D722] text-16 font-bold absolute -top-[15px] -right-[32px]",
                      inter.className,
                      {
                        hidden: data.TARGET_RANK - data.PROJECT_RANK < 1,
                      }
                    )}
                  >
                    +{data.TARGET_RANK - data.PROJECT_RANK}
                  </div>
                </div>
                <div className="mt-[4px] text-14 text-content text-opacity-50 leading-24">
                  Zielposition
                </div>
              </div>
              <div className="text-[9px] text-content text-opacity-50 absolute left-0 -bottom-[20px] w-full flex items-center justify-between">
                <div>30. Platz</div>
                <div>1. Platz</div>
              </div>
            </div>
          </div>

          <div className="col-span-2 h-full bg-cardBg rounded-[12px]">
            <div className="h-[60px] px-[24px] text-16 font-bold flex items-center text-content">
              Suchergebnisse (TOP 10)
            </div>

            <div className="overflow-y-hidden overflow-x-auto">
              <SerpTable className="table-auto w-full text-content">
                <colgroup>
                  <col className="!w-[70px]" />
                  <col className="!w-[350px]" />
                  <col className="!w-[80px]" />
                  <col className="!w-[90px]" />
                  <col className="!w-[120px]" />
                </colgroup>
                <thead>
                  <tr
                    className={clsx("text-12 text-[#8A8D95] whitespace-nowrap")}
                  >
                    <th className="text-left py-[12px] px-[24px]">Pos.</th>
                    <th className="text-left py-[12px] pr-[24px]">URL</th>
                    <th className="text-right py-[12px] px-[24px]">DR</th>
                    <th className="text-right py-[12px] px-[24px]">RD</th>
                    <th className="text-right py-[12px] px-[24px]">
                      Traffic Wert
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.SERP_RESULT.slice(0, expandSerp ? 10 : 5).map(
                    (r, i) => (
                      <tr
                        key={i}
                        className={
                          "text-content whitespace-nowrap " + inter.className
                        }
                      >
                        <td className="text-14 text-left py-[16px] px-[24px]">
                          #{i + 1}
                        </td>
                        <td className="text-14 py-[16px] pr-[24px] dark:text-white text-gray-700 hover:underline">
                          {extractDomain(r.URL)}
                        </td>
                        <td className="text-14 text-right py-[16px] px-[24px]">
                          {formatNumber(r.DR, locale)}
                        </td>
                        <td className="text-14 text-right py-[16px] px-[24px]">
                          {formatNumber(r.RD, locale)}
                        </td>
                        <td className="text-14 text-right py-[16px] px-[24px]">
                          {formatNumber(
                            Math.round(
                              data.KEYWORD_VOLUME *
                              (PosCTR[i + 1] / 100) *
                              data.KEYWORD_CPC
                            ),
                            locale
                          )}{" "}
                          € (mtl.)
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </SerpTable>
            </div>

            <div
              className="cursor-pointer transition-all hover:opacity-50 py-[16px] flex items-center justify-center gap-[6px] text-content"
              onClick={toggleExpandSerp}
            >
              {expandSerp ? (
                <>
                  <div className="text-14 font-normal text-content">
                    Show less
                  </div>
                  <ChevronUpIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                </>
              ) : (
                <>
                  <div className="text-14 font-normal text-content">
                    Show all
                  </div>
                  <ChevronDownIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                </>
              )}{" "}
            </div>
          </div>
        </div>

        {/* {expandTables && (
          <>
            <div className="col-span-3 h-fit bg-cardBg rounded-[12px]">
              <div className="h-[60px] px-[24px] text-16 font-bold flex items-center text-content">
                Suchergebnisse (TOP 10)
              </div>

              <div className="overflow-y-hidden overflow-x-auto">
                <SerpTable className="table-auto w-full text-content">
                  <colgroup>
                    <col className="!w-[70px]" />
                    <col className="!w-[500px]" />
                    <col className="!w-[80px]" />
                    <col className="!w-[80px]" />
                  </colgroup>
                  <thead>
                    <tr
                      className={clsx("text-12 font-bold", inter.className)}
                    >
                      <th className="text-left py-[12px] px-[24px]">Pos.</th>
                      <th className="text-left py-[12px] pr-[24px]">URL</th>
                      <th className="text-left py-[12px] px-[24px]">DR</th>
                      <th className="text-right py-[12px] px-[24px]">RD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.SERP_RESULT.slice(0, expandSerp ? undefined : 3).map(
                      (r, i) => (
                        <tr>
                          <td className="text-14 text-left py-[25px] px-[24px]">
                            #{i + 1}
                          </td>
                          <td className="text-14 py-[25px] pr-[24px]">
                            <Link target="_blank" href={r.URL}>
                              {extractDomain(r.URL)}
                            </Link>
                          </td>
                          <td className="text-14 text-left py-[25px] px-[24px]">
                            {r.DR}
                          </td>
                          <td className="text-14 text-right py-[25px] px-[24px]">
                            {r.RD}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </SerpTable>
              </div>

              <div
                className="cursor-pointer transition-all hover:opacity-50 pt-[12px] pb-[24px] flex items-center justify-center gap-[6px]"
                onClick={toggleExpandSerp}
              >
                {expandSerp ? (
                  <>
                    <div className="text-14 font-normal text-content">
                      Show less
                    </div>
                    <ChevronUpIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                  </>
                ) : (
                  <>
                    <div className="text-14 font-normal text-content">
                      Show all
                    </div>
                    <ChevronDownIcon className="h-[12px] w-[12px] stroke-content fill-content" />
                  </>
                )}
              </div>
            </div>

           
          </>
        )} */}
      </div>

      {/* <Divider>
        <Button
          type="text"
          $color="transparent"
          className="my-[28px] text-14 font-bold text-content"
          onClick={() => setExpandTables(!expandTables)}
          icon={
            !expandTables ? (
              <ChevronDownIcon className="h-[12px] w-[12px]  stroke-[1.5px] stroke-content fill-content" />
            ) : (
              <ChevronUpIcon className="h-[12px] w-[12px]  stroke-[1.5px] stroke-content fill-content" />
            )
          }
        >
          {!expandTables ? "Mehr anzeigen" : "Weniger anzeigen"}
        </Button>
      </Divider> */}

      <div className="mt-[32px] bg-cardBg rounded-[12px]">
        <div className="p-[32px] pb-[24px] flex items-center justify-between">
          <div className="h-[40px] text-20 font-semibold text-content">
            {data.PRODUCTS_COUNT} Empfehlungen
          </div>
          <Button
            className="text-content border-[#333741] h-[40px] w-[100px] text-14 font-semibold hover:!border-white hover:!text-content"
            disabled={data.PRODUCTS?.length === 0}
            onClick={() =>
              downloadRecommendedProductsCSV(
                data.PRODUCTS,
                `recommended-products-[${data.PROJECT}].csv`
              )
            }
            icon={<CloudDownloadIcon />}
          >
            Export
          </Button>
        </div>

        <LinkFinderProductsTableAdmin
          data={data}
          expandProducts={expandProducts}
          products={data.PRODUCTS}
        />

        <div
          className="cursor-pointer transition-all hover:opacity-50 py-[24px] flex items-center justify-center text-content gap-[6px]"
          onClick={toggleExpandProducts}
        >
          {expandProducts ? (
            <>
              <div className="text-14 font-normal text-content">Show less</div>
              <ChevronUpIcon className="h-[12px] w-[12px] stroke-content fill-content" />
            </>
          ) : (
            <>
              <div className="text-14 font-normal text-content">Show all</div>
              <ChevronDownIcon className="h-[12px] w-[12px] stroke-content fill-content" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
