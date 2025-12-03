import { ChevronUpIcon } from "@heroicons/react/24/outline";
import { Button, Collapse } from "antd";
import clsx from "clsx";
import React, { useState } from "react";
import styled from "styled-components";
import { useTranslations,useLocale } from "next-intl";
import { FeaturedOutlinedIcon } from "../Icons";

const CustomCollapse = styled(Collapse)`
  background-color: white;
  border: 1px solid #a4a7ae !important;
  box-shadow: 0px 1px 2px 0px #1018280d;

  & .ant-collapse-header {
    padding-left: 16px !important;
    padding-right: 16px !important;
    padding-bottom: 16px !important;
  }
  & .ant-collapse-header {
    align-items: center !important;
  }
  & .ant-collapse-content {
    border-top: none !important;
  }
  & .ant-collapse-content-box {
    padding-left: 52px !important;
    padding-right: 52px !important;
    padding-top: 0px !important;
    padding-bottom: 16px !important;
  }
`;

const CustomButton = styled(Button)`
  border: none !important;
`;

type OrderCancelReasonProps = {
  cancelReason: string | null;
  cancelMessage: string | null;
};

const OrderCancelReason: React.FC<OrderCancelReasonProps> = ({
  cancelReason,
  cancelMessage,
}) => {
  const t = useTranslations("global");
  const lang = useLocale();
  const [collapseOpen, setCollapseOpen] = useState(true);

  const handleCollapseChange = (key: any) => {
    console.log(key);
    setCollapseOpen(key.length > 0);
  };
  return (
    <CustomCollapse
      activeKey={collapseOpen ? 1 : 2}
      onChange={handleCollapseChange}
    >
      <Collapse.Panel
        showArrow={false}
        extra={
          <CustomButton
            icon={
              <ChevronUpIcon
                className={clsx(
                  "h-[16px] w-[16px] transition-all rotate-0 stroke-[#A4A7AE]",
                  {
                    "!rotate-180": !collapseOpen,
                  }
                )}
              />
            }
          />
        }
        key={1}
        header={
          <div className="flex gap-[16px] items-center">
            <FeaturedOutlinedIcon />
            <div className="text-[15px] leading-24 text-gray-700 font-medium">
              {t("This order was cancelled")}
            </div>
          </div>
        }
      >
        <div className="text-[#535862] pl-[10px] leading-[22px] text-14">
          <span className="font-semibold">{t("Reason")}</span>:{" "}
          {cancelReason ? t(cancelReason) : ""}
        </div>
      </Collapse.Panel>
    </CustomCollapse>
  );
};

export default OrderCancelReason;
