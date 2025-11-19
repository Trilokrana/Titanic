import { ICompetitorData } from "@/types/portfolio";
import Axios from "@/utils/axios";
import { message, Popover, PopoverProps, Spin } from "antd";
import { cn } from "@/utils/cn";
import { Inter } from "next/font/google";
import { useCallback, useEffect, useState } from "react";

const inter = Inter({ subsets: ["latin"] });

interface CompetitorsPopupProps extends PopoverProps {
  domain: string;
  btnText?: string;
}

export default function CompetitorsPopup({
  domain,
  btnText,
  ...popoverProps
}: CompetitorsPopupProps) {
  const [open, setOpen] = useState<boolean>(false);
  const [isCompDataLoading, setIsCompDataLoading] = useState<boolean>(false);
  const [compData, setCompData] = useState<ICompetitorData>(
    {} as ICompetitorData
  );

  const getCompetitorsAverage = (product: ICompetitorData) => {
    if (!product.COMPETITOR_PRICES?.length) return 0;

    let count = product.COMPETITOR_PRICES.length;
    let sum = product.COMPETITOR_PRICES.reduce(
      (prev, curr) => prev + curr.PRICE,
      0
    );

    return Math.ceil(sum / count);
  };

  const fetchCompData = useCallback(async () => {
    setIsCompDataLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/portfolio/domain/get-competitors-data",
        { domain }
      );
      setCompData(res.data);
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setIsCompDataLoading(false);
    }
  }, [domain]);

  useEffect(() => {
    if (open && !!!compData?.DOMAIN) fetchCompData();
  }, [open]);

  return (
    <Popover
      placement="top"
      open={open}
      onOpenChange={setOpen}
      content={
        isCompDataLoading ? (
          <Spin />
        ) : !compData.COMPETITOR_PRICES?.length ? (
          <div>
            No competitors data <br />
            available for: {domain}
          </div>
        ) : (
          <div className={inter.className}>
            {compData.COMPETITOR_PRICES?.map((cp: any, i: any) => (
              <div
                key={i}
                className={cn("flex justify-between gap-[25px]", {
                  "font-bold":
                    i === 0 || compData.COMPETITOR_PRICES.length - 1 === i,
                })}
              >
                <span>{cp.COMPETITOR}</span>
                <span>{Math.round(cp.PRICE)} €</span>
              </div>
            ))}
            <div className="my-2 border-[0.5px] border-black w-full"></div>
            <div className="flex justify-between gap-[25px]">
              <span>Ø</span>
              {getCompetitorsAverage(compData)}
            </div>
          </div>
        )
      }
      {...popoverProps}
    >
      <div className="cursor-pointer text-blue-600 text-xs font-semibold">
        <span>{btnText ?? "Competitors"}</span>
      </div>
    </Popover>
  );
}
