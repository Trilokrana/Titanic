"use client";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";

const LinkfinderGuide = () => {
  const t = useTranslations("LinkFinderAI");
  const lang = useLocale();
  return (
    <>
      <section className="w-full text-center bg-white dark:bg-[#FFFFFF0D] rounded-[8px] p-[32px] border border-[#E5E7EB] dark:border-[#FFFFFF1A]">
        <h2 className="text-2xl font-semibold text-content dark:text-[#d9d9d9]">
          {t.rich("GUIDE_TITLE", {
            span: (chunks) => (
              <span className="text-[#3e4fea] dark:text-[#e1ff00]">
                {" "}
                {chunks}
              </span>
            ),
          })}
        </h2>
        <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
          {t("GUIDE_DESCRIPTION")}
        </p>
      </section>

      <section className="mt-[32px] w-full text-left bg-white dark:bg-[#FFFFFF0D] rounded-[8px] p-[32px] border border-[#E5E7EB] dark:border-[#FFFFFF1A]">
        <h3 className="text-xl font-semibold text-content dark:text-[#d9d9d9]">
          {t.rich("START_TITLE", {
            span: (chunks) => (
              <span className="text-[#3e4fea] dark:text-[#e1ff00]">
                {" "}
                {chunks}
              </span>
            ),
          })}
        </h3>
        <div className="flex gap-10 mt-5 pb-5 border-b dark:border-[#FFFFFF1A]">
          <div className="w-7/12">
            <h4 className="text-lg font-semibold text-content dark:text-[#d9d9d9]">
              {t("STEP_1_TITLE")}
            </h4>
            <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
              {t("STEP_1_DESC")}
            </p>
          </div>
          <div className="w-5/12">
            <Image
              height={300}
              width={600}
              className="w-full rounded-lg"
              alt=""
              src={
                lang === "de"
                  ? "/assets/svg/linkfinder-guide-1.svg"
                  : "/assets/png/linkfinder-guide-1.png"
              }
            />
          </div>
        </div>
        <div className="flex gap-10 mt-5 pb-5 border-b dark:border-[#FFFFFF1A]">
          <div className="w-7/12">
            <h4 className="text-lg font-semibold text-content dark:text-[#d9d9d9]">
              {t("STEP_2_TITLE")}
            </h4>
            <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
              {t("STEP_2_DESC")}
            </p>
          </div>
          <div className="w-5/12">
            <Image
              height={300}
              width={600}
              className="w-full rounded-lg"
              alt=""
              src={
                lang === "de"
                  ? "/assets/svg/linkfinder-guide-2.svg"
                  : "/assets/png/linkfinder-guide-2.png"
              }
            />
          </div>
        </div>
        <div className="flex gap-10 mt-5 pb-5 border-b dark:border-[#FFFFFF1A]">
          <div className="w-7/12">
            <h4 className="text-lg font-semibold text-content dark:text-[#d9d9d9]">
              {t("STEP_3_TITLE")}
            </h4>
            <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
              {t("STEP_3_DESC")}
            </p>
          </div>
          <div className="w-5/12">
            <Image
              height={300}
              width={600}
              className="w-full rounded-lg"
              alt=""
              src={
                lang === "de"
                  ? "/assets/svg/linkfinder-guide-3.svg"
                  : "/assets/png/linkfinder-guide-3.png"
              }
            />
          </div>
        </div>
        <div className="flex gap-10 mt-5 pb-5 border-b dark:border-[#FFFFFF1A]">
          <div className="w-7/12">
            <h4 className="text-lg font-semibold text-content dark:text-[#d9d9d9]">
              {t("STEP_4_TITLE")}
            </h4>
            <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
              {t("STEP_4_DESC")}
            </p>
          </div>
          <div className="w-5/12">
            <Image
              height={300}
              width={600}
              className="w-full rounded-lg"
              alt=""
              src={
                lang === "de"
                  ? "/assets/svg/linkfinder-guide-4.svg"
                  : "/assets/png/linkfinder-guide-4.png"
              }
            />
          </div>
        </div>
        <div className="flex gap-10 mt-5 pb-5 border-b dark:border-[#FFFFFF1A]">
          <div className="w-7/12">
            <h4 className="text-lg font-semibold text-content dark:text-[#d9d9d9]">
              {t("STEP_5_TITLE")}
            </h4>
            <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
              {t("STEP_5_DESC")}
            </p>
          </div>
          <div className="w-5/12">
            <Image
              height={300}
              width={600}
              className="w-full rounded-lg"
              alt=""
              src={
                lang === "de"
                  ? "/assets/svg/linkfinder-guide-5.svg"
                  : "/assets/png/linkfinder-guide-5.png"
              }
            />
          </div>
        </div>
      </section>
    </>
  );
};

export default LinkfinderGuide;
