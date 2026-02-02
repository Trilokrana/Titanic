import Button from "@/components/Customized/Button";
import Favicon from "@/components/Customized/Favicon";
import { AiBadgeIcon, ArrowRightIcon } from "@/components/Icons";
import { Link } from "@/i18n/routing";
import { extractDomain, truncate } from "@/utils/functions";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React from "react";

interface LinkfinderItem {
  ID: string | number;
  PROJECT: string;
}

interface LinkfinderProps {
  linkfinderData: LinkfinderItem[] | null;
}

const Linkfinder = ({ linkfinderData }: LinkfinderProps) => {
  const t = useTranslations("Dashboard_v2");
  return (
    <div className="p-8 rounded-[20px] bg-[#0C111D] h-[338px] relative">
      <div className="flex justify-between items-center">
        <div className="text-[#E1FF00] font-medium text-[24px] leading-[100%]">
          <div className="relative">
            <span className="mr-0.5">{"Linkfinder"}</span>
            <AiBadgeIcon
              darkMode={true}
              className="absolute -right-[22px] top-[2px]"
            />
          </div>
        </div>
        <Link href={"/linkfinder-ai"}>
          <Button
            type="primary"
            shape="circle"
            $color="#E1FF00"
            className="w-[42px]! h-[42px]! flex items-center justify-center z-1"
            icon={<ArrowRightIcon className="w-3" />}
          />
        </Link>
      </div>
      <div className="text-[16px] leading-[120%] w-[242px] text-white mt-6">
        {t("LINKFINDER_INTRO")}
      </div>
      <Image
        width={316}
        height={272}
        src="/assets/svg/linkfinder-dashboard-illustration.svg"
        alt="illustration"
        className="absolute bottom-0 right-0"
      />
      <div
        style={{
          background:
            "radial-gradient(47.4% 47.4% at 50% 50%, rgba(62, 79, 234, 0.172) 50.22%, rgba(62, 79, 234, 0) 75.96%)",
        }}
        className="w-[642px] h-[578px] absolute -bottom-[142px] -right-[72px] rounded-full blur-[15px]"
      ></div>

      <div className="left-8 bottom-8 absolute w-[68px] flex items-center gap-2">
        {linkfinderData &&
          linkfinderData?.map((item: any, index: number) => (
            <Link href={`/linkfinder-ai/${item.ID}`} key={index}>
              <div className="flex flex-col items-center gap-2">
                <Favicon
                  target={item.PROJECT}
                  className="h-[48px] w-[48px] rounded-full z-10 text-content"
                />
                <div className="text-[#8A8D95] text-[11px] text-center whitespace-nowrap font-medium z-10">
                  {truncate(extractDomain(item.PROJECT), 14)}
                </div>
              </div>
            </Link>
          ))}
      </div>
    </div>
  );
};

export default Linkfinder;
