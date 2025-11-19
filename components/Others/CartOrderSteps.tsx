import { ChevronUpIcon } from "@heroicons/react/24/outline";
import { Collapse, Steps } from "antd";
import { cn } from "@/utils/cn";
import useTranslation from "next-translate/useTranslation";
import React, { useState } from "react";
import styled from "styled-components";
import Button from "../Customized/Button";

const CustomCollapse = styled(Collapse)`
  background-color: white;

  & .ant-collapse-header {
    padding-left: 24px !important;
    padding-right: 24px !important;
  }
  & .ant-collapse-header {
    align-items: center !important;
  }
  & .ant-collapse-content-box {
    border-top: 1px solid #e9ebef;
    padding-left: 52px !important;
    padding-right: 52px !important;
    padding-top: 24px !important;
    padding-bottom: 24px !important;
  }
`;

const StyledSteps = styled(Steps)`
  & .ant-steps-item-title {
    font-size: 14px;
    font-weight: 600;
    line-height: 18px;
  }
  & .ant-steps-item-description {
    font-size: 14px;
    font-weight: 400;
    line-height: 24px;
    padding-bottom: 40px !important;
  }
  & .ant-steps-item-icon {
    background-color: #f0f4f8 !important;
    border-color: #f0f4f8 !important;
  }
  & .ant-steps-icon {
    color: #354252 !important;
    font-size: 14px;
  }
`;

const CartOrderSteps = () => {
  const { t, lang } = useTranslation("global");
  const [collapseOpen, setCollapseOpen] = useState(false);

  const handleCollapseChange = (key: any) => {
    console.log(key);
    setCollapseOpen(key.length > 0);
  };

  const STEPS = [
    {
      title: t("Add a backlink to the shopping basket"),
      status: "process",
      description: (
        <div
          dangerouslySetInnerHTML={{
            __html: t("cart_steps_description_1"),
          }}
        ></div>
      ),
    },
    {
      title: t("Payment & customisation"),
      status: "process",
      description: (
        <div
          dangerouslySetInnerHTML={{
            __html: t("cart_steps_description_2"),
          }}
        ></div>
      ),
    },
    {
      title: t("Order fulfilment"),
      status: "process",
      description: (
        <div
          dangerouslySetInnerHTML={{
            __html: t("cart_steps_description_3"),
          }}
        ></div>
      ),
    },
  ];
  return (
    <div>
      <CustomCollapse
        ghost
        activeKey={collapseOpen ? 1 : 2}
        onChange={handleCollapseChange}
      >
        <Collapse.Panel
          showArrow={false}
          extra={
            <Button
              icon={
                <ChevronUpIcon
                  className={cn("h-[16px] w-[16px] transition-all rotate-0", {
                    "!rotate-180": !collapseOpen,
                  })}
                />
              }
              className="h-[40px] w-[40px] min-w-[40px]"
            />
          }
          key={1}
          header={
            <div className="flex gap-[16px]">
              <div className="flex-1">
                <p className="text-[16px] leading-22 text-gray-700 font-semibold">
                  {t("Ordering Process Details")}
                </p>
              </div>
            </div>
          }
        >
          <div className="text-[#354252]">
            <div className="font-semibold text-24 leading-[38px] mb-[10px]">
              {t("Backlink order steps")}
            </div>
            {/* @ts-ignore */}
            <StyledSteps direction="vertical" size="small" items={STEPS} />
            <div>
              <div className="font-semibold text-[24px] leading-[38px]">
                {t("Do you have any questions?")}
              </div>
              <div className="leading-[22px] text-14 mt-2">
                {t(
                  "Feel free to contact us via live chat or by phone - we will be happy to help you find the best backlinks for your project!"
                )}
              </div>
              <div className="flex gap-[16px] mt-4">
                <a href="tel:+49022237960039" className="w-full">
                  <Button
                    $color="#F5F8FA"
                    size="large"
                    className="w-full font-semibold text-14 leading-18"
                  >
                    +49 (0) 222 3796 003 9
                  </Button>
                </a>

                <Button
                  id="launch-chat"
                  $color="#F5F8FA"
                  size="large"
                  className="w-full font-semibold text-14 leading-18"
                >
                  Online Chat
                </Button>
              </div>
            </div>
          </div>
        </Collapse.Panel>
      </CustomCollapse>
    </div>
  );
};

export default CartOrderSteps;
