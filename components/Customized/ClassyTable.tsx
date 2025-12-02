import { CopyIcon, ExportIcon } from "@/components/Icons";
import { applyDiscount } from "@/utils/functions";
import { CheckIcon, XMarkIcon } from "@heroicons/react/20/solid";
import {
  ArrowUpCircleIcon,
  Cog8ToothIcon,
  EllipsisVerticalIcon,
} from "@heroicons/react/24/outline";
import { Button, Checkbox, Popover } from "antd";
import { cn } from "@/utils/cn";
import moment from "moment";
import { Inter } from "next/font/google";
import { Link } from "@/i18n/routing";

const inter = Inter({ subsets: ["latin"] });

interface ClassyTableProps {
  portfolio: any[];
}

export default function ClassyTable({ portfolio }: ClassyTableProps) {
  let columns = [
    {
      name: "Domain",
      render: (col: any) => (
        <div className="flex items-center gap-4">
          <Checkbox /> <span>{col.name}</span>
        </div>
      ),
    },
    { name: "Sell Price" },
    { name: "Buy Price" },
    { name: "Contact" },
    { name: "Views" },
    { name: "ATC" },
    { name: "Orders" },
    { name: "Data" },
    { name: "" },
  ];

  const competitionPrices = [
    { competitor: "Backlinked", price: "231 €", highlight: true },
    { competitor: "SEO Galaxy", price: "196 €", highlight: false },
    { competitor: "Bazoom", price: "133 €", highlight: false },
    { competitor: "Backlinked", price: "96 €", highlight: false },
    { competitor: "Guestpostlinks", price: "38 €", highlight: true },
  ];

  const competitionContent = (
    <div className="w-[125px]">
      {competitionPrices.map((c, i) => (
        <div
          key={i}
          className={cn(
            "text-[11px] leading-18 text-content flex justify-between items-center",
            {
              "font-semibold": c.highlight,
            }
          )}
        >
          <span>{c.competitor}</span>
          <span>{c.price}</span>
        </div>
      ))}
      <div className="my-[8px] border-b border-black"></div>
      <div className="text-[11px] leading-18 text-content flex justify-between items-center">
        <span>Ø</span>
        <span>183 €</span>
      </div>
    </div>
  );

  return (
    <div className="overflow-x-auto">
      <table className={inter.className}>
        <thead className="w-full border-y border-gray-200">
          {columns.map((col) => (
            <th className="whitespace-nowrap text-left py-[12px] px-[24px] font-medium text-gray-600 text-12 leading-18">
              {!!col.render ? col.render(col) : col.name}
            </th>
          ))}
        </thead>
        <tbody>
          {portfolio?.map((data, index) => (
            <tr
              key={index}
              className={cn("border-b border-gray-200 whitespace-nowrap", {
                "bg-gray-50": index % 2 === 0,
              })}
            >
              <td className="h-[72px] px-[24px]">
                <div className="flex items-center gap-4">
                  <Checkbox />

                  <div>
                    <div className="flex items-center leading-20">
                      <span className="mr-2.5 h-[8px] w-[8px] bg-[#17B26A] rounded-full"></span>
                      <span className="text-content text-14 font-medium">
                        {data.DOMAIN}
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-600 font-light">
                      Purchased on{" "}
                      {moment(data.LAST_PURCHASED_ON).format("DD.MM.YYYY")}
                    </span>
                  </div>
                </div>
              </td>

              <td className="h-[72px] px-[24px]">
                <div>
                  <span className="block text-content text-14 leading-20 font-bold">
                    {applyDiscount(data.PRICE, data.SALE)
                      .toLocaleString("es-ES", {
                        minimumFractionDigits: 2,
                      })
                      .replace(".", ",")}{" "}
                    €
                  </span>
                  <Popover content={competitionContent} placement="left">
                    <span className="block text-content text-[11px] font-light leading-20">
                      Competition: <span className="text-[#34A853]">395 €</span>
                    </span>
                  </Popover>
                </div>
              </td>

              <td className="h-[72px] px-[24px]">
                <div>
                  <span className="block text-content text-14 leading-20 font-bold">
                    {data.EK > 0
                      ? data.EK.toLocaleString("es-ES", {
                          minimumFractionDigits: 2,
                        }).replace(".", ",") + " €"
                      : "-"}
                  </span>
                  <span className="block text-content text-[11px] font-light leading-20">
                    Profit:{" "}
                    <span className="text-[#34A853]">
                      {data.EK > 0
                        ? `${(data.PRICE - data.EK)
                            .toLocaleString("es-ES", {
                              minimumFractionDigits: 2,
                            })
                            .replace(".", ",")} €`
                        : "N/A "}
                    </span>
                  </span>
                </div>
              </td>

              <td className="h-[72px] px-[24px]">
                <div>
                  <span className="block text-content text-14 leading-20 font-bold">
                    {data.PUBLISHER_EMAIL ?? "-"}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-content text-[11px] font-light leading-20">
                      {data.PUBLISHER_PHONE ?? "-"}
                    </span>
                    {!!data.PUBLISHER_PHONE && (
                      <>
                        <CopyIcon className="w-[10px] h-[10px] stroke-content" />
                        <ExportIcon className="w-[10px] h-[10px] stroke-content" />
                      </>
                    )}
                  </div>
                </div>
              </td>

              <td className="h-[72px] px-[24px]">
                <span className="block text-content text-14 leading-20 font-bold">
                  236
                </span>
              </td>

              <td className="h-[72px] px-[24px]">
                <span className="block text-content text-14 leading-20 font-bold">
                  111
                </span>
              </td>

              <td className="h-[72px] px-[24px]">
                <span className="block text-content text-14 leading-20 font-bold">
                  {data.order_count}
                </span>
              </td>

              <td className="h-[72px] px-[24px]">
                {index % 2 === 0 ? (
                  <div className="w-[26px] h-[16px] bg-[#ECFDF3] border border-[#ABEFC6] flex items-center justify-center rounded-[16px]">
                    <CheckIcon className="h-[10px] w-[10px] text-[#17B26A]" />
                  </div>
                ) : (
                  <div className="w-[26px] h-[16px] bg-[#FEF3F2] border border-[#FECDCA] flex items-center justify-center rounded-[16px]">
                    <XMarkIcon className="h-[10px] w-[10px] text-[#F04438]" />
                  </div>
                )}
              </td>

              <td className="h-[72px] px-[24px]">
                <div className="flex items-center gap-1 5">
                  <Button
                    type="text"
                    icon={<ArrowUpCircleIcon className="h-[20px] w-[20px]" />}
                  />
                  <Link href="/admin/edit-product">
                    <Button
                      type="text"
                      icon={<Cog8ToothIcon className="h-[20px] w-[20px]" />}
                    />
                  </Link>
                  <Button
                    type="text"
                    icon={
                      <div className="flex">
                        <EllipsisVerticalIcon className="h-[22px] mx-[-8px]" />
                        <EllipsisVerticalIcon className="h-[22px] mx-[-8px]" />
                      </div>
                    }
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
