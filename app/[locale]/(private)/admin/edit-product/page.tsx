"use client";

import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import Select from "@/components/Customized/Select";
import Switch from "@/components/Customized/Switch";
import { CopyIcon, ExportIcon } from "@/components/Icons";
import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { ArrowDownCircleIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export default function EditProduct() {
  return (
    <AdminPageLayout>
      <BasicMeta title="Edit Product" />
      <div className="mx-auto max-w-[640px] mb-5">
        <div className="flex items-center gap-3">
          <span className="text-22 leading-[28px] font-semibold text-gray-900">
            justscale.de
          </span>
          <ExportIcon className="stroke-gray-900" />
        </div>

        <div
          className={clsx(
            inter.className,
            "mt-[20px] p-[24px] bg-white border border-gray-200 rounded-[12px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]"
          )}
        >
          <div className="mb-[10px]">
            <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
              Domain
            </label>
            <Input
              size="large"
              placeholder="justscale.de"
              suffix={<Switch $color="#17B26A" />}
              prefix={
                <div className="relative">
                  <span className="text-gray-600 pr-[24px]">https://</span>
                  <span className="absolute h-[42px] right-[12px] top-[-9px] border-l border-gray-300"></span>
                </div>
              }
            />
          </div>
        </div>

        <div className="mt-[30px] flex items-center justify-between">
          <span className="text-18 leading-[28px] font-semibold text-gray-900">
            Price
          </span>

          <Button
            type="link"
            icon={<ArrowDownCircleIcon className="h-[18px] w-[18px]" />}
            className="text-14"
          >
            Update prices
          </Button>
        </div>

        <div
          className={clsx(
            inter.className,
            "mt-[20px] bg-white border border-gray-200 rounded-[12px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]"
          )}
        >
          <div className="p-[24px] grid grid-cols-2 gap-y-3 gap-x-5">
            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Sell Price
              </label>
              <Input size="large" prefix="€" placeholder="0.00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Discount Price (Daily Deals)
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
                Buy Price
              </label>
              <Input size="large" prefix="€" placeholder="0.00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Profit
              </label>
              <Input size="large" prefix="€" placeholder="0.00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Cheapest Competitor
              </label>
              <Input size="large" prefix="€" placeholder="0.00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Most Expensive Competitor
              </label>
              <Input size="large" prefix="€" placeholder="0.00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Price History
              </label>
              <div className="mt-3 flex items-center gap-2">
                {["6 M", "1 Y", "2 Y", "ALL", "ORDERS"].map((t, i) => (
                  <div
                    key={i}
                    className={clsx(
                      "w-fit min-w-[40px] px-[8px] h-[22px] flex items-center justify-center text-12 font-medium border-[1.5px] rounded-[16px]",
                      {
                        "text-content border-content": i === 0,
                        "text-[#D0D5DD] border-[#D0D5DD]": i > 0,
                      }
                    )}
                  >
                    {t}
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-[10px]">
              {/* <Input size="large" placeholder="0.00" className="mt-[20px]" /> */}
              <Select
                mode="tags"
                style={{ width: "100%" }}
                placeholder="Tags Mode"
                defaultValue={["Backlinked", "seo-galaxy"]}
                className="mt-[20px]"
              />
            </div>
          </div>

          <hr />

          <div className="py-[16px] px-[24px] w-full flex justify-end">
            <Button size="large" type="primary">
              Save changes
            </Button>
          </div>
        </div>

        <div className="mt-[30px] flex items-center justify-between">
          <span className="text-18 leading-[28px] font-semibold text-gray-900">
            Metrics
          </span>

          <Button
            type="link"
            icon={<ArrowDownCircleIcon className="h-[18px] w-[18px]" />}
            className="text-14"
          >
            Update metrics
          </Button>
        </div>

        <div
          className={clsx(
            inter.className,
            "mt-[20px] bg-white border border-gray-200 rounded-[12px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]"
          )}
        >
          <div className="p-[24px] grid grid-cols-2 gap-y-3 gap-x-5">
            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                DR (Domain Rating)
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                DA (Domain Authority)
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Sichtbarkeitsindex (Sistrix)
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                R/L Ratio
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Reffering Domains
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Linked Domains
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Indexed Keywords
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Traffic
              </label>
              <Input size="large" placeholder="00" />
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Language
              </label>
              <Select size="large" defaultValue={""} className="w-full">
                <Select.Option value="">Select Language</Select.Option>
                <Select.Option value="eng_au">
                  English (Australian)
                </Select.Option>
                <Select.Option value="de">Deutsch (German)</Select.Option>
              </Select>
            </div>

            <div className="mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Category
              </label>
              <Select size="large" defaultValue={""} className="w-full">
                <Select.Option value="">Select Language</Select.Option>
                <Select.Option value="eng_au">Sportsx</Select.Option>
                <Select.Option value="de">Internet </Select.Option>
                <Select.Option value="de">SEO </Select.Option>
              </Select>
            </div>
          </div>

          <hr />

          <div className="py-[16px] px-[24px] w-full flex justify-end">
            <Button size="large" type="primary">
              Save changes
            </Button>
          </div>
        </div>

        <div className="mt-[30px] flex items-center justify-between">
          <span className="text-18 leading-[28px] font-semibold text-gray-900">
            Publisher
          </span>
        </div>

        <div
          className={clsx(
            inter.className,
            "mt-[20px] bg-white border border-gray-200 rounded-[12px] shadow-[0px_1px_2px_0px_rgba(16,24,40,0.05)]"
          )}
        >
          <div className="p-[24px] grid grid-cols-2 gap-y-3 gap-x-5">
            <div className="col-span-2 mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Domain
              </label>
              <Input
                size="large"
                placeholder="justscale.de"
                suffix={
                  <div className="flex items-center gap-2">
                    <CopyIcon className="w-[14px] h-[14px] stroke-[#66708580]" />
                    <ExportIcon className="w-[14px] h-[14px] stroke-[#66708580]" />
                  </div>
                }
                prefix={
                  <div className="relative">
                    <span className="text-gray-600 pr-[24px]">https://</span>
                    <span className="absolute h-[42px] right-[12px] top-[-9px] border-l border-gray-300"></span>
                  </div>
                }
              />
            </div>

            <div className="col-span-2 mb-[10px]">
              <label className="block mb-2 text-14 leading-20 font-medium text-gray-700">
                Contact
              </label>
              <div className="flex items-center gap-5">
                <Input
                  size="large"
                  placeholder="mail@justscale.de"
                  suffix={
                    <div className="flex items-center gap-2">
                      <CopyIcon className="w-[14px] h-[14px] stroke-[#66708580]" />
                      <ExportIcon className="w-[14px] h-[14px] stroke-[#66708580]" />
                    </div>
                  }
                />
                <Input
                  size="large"
                  placeholder="+49 (0) 1299 834833"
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
                Infomation
              </label>
              <Input.TextArea
                size="large"
                rows={5}
                placeholder="I'm a Product Designer based in Melbourne, Australia. I specialise in UX/UI design, brand strategy, and Webflow development."
              />
            </div>
          </div>

          <hr />

          <div className="py-[16px] px-[24px] w-full flex justify-end">
            <Button size="large" type="primary">
              Save changes
            </Button>
          </div>
        </div>
      </div>
    </AdminPageLayout>
  );
}

