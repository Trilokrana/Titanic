"use client";

import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import Select from "@/components/Customized/Select";
import Switch from "@/components/Customized/Switch";
import BasicMeta from "@/components/Others/BasicMeta";
import { CopyIcon, ExportIcon } from "@/components/Icons";
import { ArrowDownCircleIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export default function AdminAddProductPage() {
  const t = useTranslations("AdminAddProduct");

  return (
    <>
      <BasicMeta title={t("metaTitle")} />

      <div className="mx-auto max-w-[640px] mb-5">
        {/* Domain / Basic Product Info */}
        <div
          className={clsx(
            inter.className,
            "mt-[20px] p-[24px] bg-white border border-gray-200 rounded-[12px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]",
          )}
        >
          <div className="mb-[10px]">
            <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
              {t("domainLabel")}
            </label>
            <Input
              size="large"
              placeholder={t("domainPlaceholder")}
              suffix={<Switch $color="#17B26A" />}
              prefix={
                <div className="relative">
                  <span className="text-gray-600 pr-[24px]">
                    {t("protocolPrefix")}
                  </span>
                  <span className="absolute h-[42px] right-[12px] top-[-9px] border-l border-gray-300" />
                </div>
              }
            />
          </div>
        </div>

        {/* Price Section */}
        <div className="mt-[30px] flex items-center justify-between">
          <span className="text-18 leading-[28px] font-semibold text-gray-900">
            {t("priceTitle")}
          </span>

          <Button
            type="link"
            icon={<ArrowDownCircleIcon className="h-[18px] w-[18px]" />}
            className="text-14"
          >
            {t("updatePrices")}
          </Button>
        </div>

        <div
          className={clsx(
            inter.className,
            "mt-[20px] bg-white border border-gray-200 rounded-[12px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]",
          )}
        >
          <div className="p-[24px] grid grid-cols-2 gap-y-3 gap-x-5">
            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("sellPrice")}
              </label>
              <Input size="large" prefix="€" placeholder="0.00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("discountPrice")}
              </label>
              <Input
                size="large"
                prefix="€"
                suffix={
                  <Input
                    bordered={false}
                    className="w-[50px]"
                    placeholder="0"
                    suffix="%"
                  />
                }
                placeholder="0.00"
              />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("buyPrice")}
              </label>
              <Input size="large" prefix="€" placeholder="0.00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("profit")}
              </label>
              <Input size="large" prefix="€" placeholder="0.00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("cheapestCompetitor")}
              </label>
              <Input size="large" prefix="€" placeholder="0.00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("mostExpensiveCompetitor")}
              </label>
              <Input size="large" prefix="€" placeholder="0.00" />
            </div>
          </div>

          <hr />

          <div className="py-[16px] px-[24px] w-full flex justify-end">
            <Button size="large" type="primary">
              {t("saveChanges")}
            </Button>
          </div>
        </div>

        {/* Metrics Section */}
        <div className="mt-[30px] flex items-center justify-between">
          <span className="text-18 leading-[28px] font-semibold text-gray-900">
            {t("metricsTitle")}
          </span>

          <Button
            type="link"
            icon={<ArrowDownCircleIcon className="h-[18px] w-[18px]" />}
            className="text-14"
          >
            {t("updateMetrics")}
          </Button>
        </div>

        <div
          className={clsx(
            inter.className,
            "mt-[20px] bg-white border border-gray-200 rounded-[12px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]",
          )}
        >
          <div className="p-[24px] grid grid-cols-2 gap-y-3 gap-x-5">
            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("dr")}
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("da")}
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("visibilityIndex")}
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("rlRatio")}
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("referringDomains")}
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("linkedDomains")}
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("indexedKeywords")}
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("traffic")}
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("language")}
              </label>
              <Select size="large" defaultValue="" className="w-full">
                <Select.Option value="">
                  {t("languagePlaceholder")}
                </Select.Option>
                <Select.Option value="eng_au">
                  {t("languageEngAu")}
                </Select.Option>
                <Select.Option value="de">
                  {t("languageDe")}
                </Select.Option>
              </Select>
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("category")}
              </label>
              <Select size="large" defaultValue="" className="w-full">
                <Select.Option value="">
                  {t("categoryPlaceholder")}
                </Select.Option>
                <Select.Option value="sports">
                  {t("categorySports")}
                </Select.Option>
                <Select.Option value="internet">
                  {t("categoryInternet")}
                </Select.Option>
                <Select.Option value="seo">
                  {t("categorySeo")}
                </Select.Option>
              </Select>
            </div>
          </div>

          <hr />

          <div className="py-[16px] px-[24px] w-full flex justify-end">
            <Button size="large" type="primary">
              {t("saveChanges")}
            </Button>
          </div>
        </div>

        {/* Publisher Section */}
        <div className="mt-[30px] flex items-center justify-between">
          <span className="text-18 leading-[28px] font-semibold text-gray-900">
            {t("publisherTitle")}
          </span>
        </div>

        <div
          className={clsx(
            inter.className,
            "mt-[20px] bg-white border border-gray-200 rounded-[12px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]",
          )}
        >
          <div className="p-[24px] grid grid-cols-2 gap-y-3 gap-x-5">
            <div className="col-span-2 mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("publisherDomainLabel")}
              </label>
              <Input
                size="large"
                placeholder={t("publisherDomainPlaceholder")}
                suffix={
                  <div className="flex items-center gap-2">
                    <CopyIcon className="w-[14px] h-[14px] stroke-[#66708580]" />
                    <ExportIcon className="w-[14px] h-[14px] stroke-[#66708580]" />
                  </div>
                }
                prefix={
                  <div className="relative">
                    <span className="text-gray-600 pr-[24px]">
                      {t("protocolPrefix")}
                    </span>
                    <span className="absolute h-[42px] right-[12px] top-[-9px] border-l border-gray-300" />
                  </div>
                }
              />
            </div>

            <div className="col-span-2 mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("contactLabel")}
              </label>
              <div className="flex items-center gap-5">
                <Input
                  size="large"
                  placeholder={t("contactEmailPlaceholder")}
                  suffix={
                    <div className="flex items-center gap-2">
                      <CopyIcon className="w-[14px] h-[14px] stroke-[#66708580]" />
                      <ExportIcon className="w-[14px] h-[14px] stroke-[#66708580]" />
                    </div>
                  }
                />
                <Input
                  size="large"
                  placeholder={t("contactPhonePlaceholder")}
                  suffix={
                    <div className="flex items-center gap-2">
                      <CopyIcon className="w-[14px] h-[14px] stroke-[#66708580]" />
                      <ExportIcon className="w-[14px] h-[14px] stroke-[#66708580]" />
                    </div>
                  }
                />
              </div>
            </div>

            <div className="col-span-2 mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                {t("infoLabel")}
              </label>
              <Input.TextArea
                size="large"
                rows={5}
                placeholder={t("infoPlaceholder")}
              />
            </div>
          </div>

          <hr />

          <div className="py-[16px] px-[24px] w-full flex justify-end">
            <Button size="large" type="primary">
              {t("saveChanges")}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}


