import Button from "@/components/Customized/Button";
import { ArrowRightIcon, PrimeIcon } from "@/components/Icons";
import Show from "@/components/Others/Show";
import { Link } from "@/i18n/routing";
import { getHighestVisitedPageLocalStorage } from "@/utils/functions";
import { useTranslations } from "next-intl";
import React from "react";

const Backlinks = () => {
  const t = useTranslations("Dashboard_v2");
  const HIGHEST_VISITED_PAGE = getHighestVisitedPageLocalStorage() as
    | string
    | null;
  const backlinksRow: Array<Array<{ key: string; content: React.ReactNode }>> =
    [
      [{ key: "portfolio", content: t("BACKLINKS_PORTFOLIO") }],
      [
        { key: "prime", content: <PrimeIcon className="h-[17px] w-[50px]" /> },
        { key: "deals", content: "Deals" },
      ],
      [
        { key: "new", content: t("NEW") },
        { key: "special-topics", content: "Special Topics" },
      ],
      [{ key: "nofollow", content: "Nofollow" }],
    ];

  const advertorialsRow: Array<
    Array<{ key: string; content: React.ReactNode }>
  > = [
    [
      { key: "advertorial", content: "Advertorial" },
      { key: "press-releases", content: "Press Releases" },
    ],
    [
      { key: "brand-mentions", content: "Brand Mentions" },
      { key: "premium-content", content: "Content Writing" },
    ],
  ];

  const computedRows =
    HIGHEST_VISITED_PAGE === "ADVERTORIAL" ? advertorialsRow : backlinksRow;

  return (
    <div className="bg-white p-8 rounded-[20px] h-full self-stretch">
      <div className="flex justify-between items-center">
        <div className="font-medium text-[24px] leading-[100%]">
          {HIGHEST_VISITED_PAGE === "ADVERTORIAL" ? "Digital PR" : "Backlinks"}
        </div>
        <Link
          href={
            HIGHEST_VISITED_PAGE === "ADVERTORIAL"
              ? "/advertorial"
              : "/backlinks"
          }
        >
          <Button
            type="primary"
            shape="circle"
            size="small"
            $color="#F5F8FA"
            icon={<ArrowRightIcon className="w-5 stroke-[#2B456B]!" />}
          />
        </Link>
      </div>
      <div className="mt-6 space-y-3">
        {computedRows.map((row, rowIndex) => {
          const rowContent = row.map((item) => (
            <div className="space-y-3">
              <Show IF={HIGHEST_VISITED_PAGE === "ADVERTORIAL"}>
                <Link href={`/${item.key}`}>
                  <div
                    key={item.key}
                    className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]"
                  >
                    <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap flex items-center">
                      {item.content}
                    </div>
                  </div>
                </Link>
              </Show>
              <Show IF={HIGHEST_VISITED_PAGE === "BACKLINKS"}>
                <Link href={`/backlinks`}>
                  <div
                    key={item.key}
                    className="py-[5px] px-3 flex gap-[3px] bg-[#F5F8FA] rounded-[30px] max-w-min max-h-[34px]"
                  >
                    <div className="text-[#2B456B] text-[12px] leading-6 font-medium whitespace-nowrap flex items-center">
                      {item.content}
                    </div>
                  </div>
                </Link>
              </Show>
            </div>
          ));

          return row.length === 1 ? (
            <React.Fragment key={`row-${rowIndex}`}>
              {rowContent}
            </React.Fragment>
          ) : (
            <div className="flex gap-3" key={`row-${rowIndex}`}>
              {rowContent}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Backlinks;
