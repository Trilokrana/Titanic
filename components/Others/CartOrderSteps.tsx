"use client";

import { ChevronUpIcon } from "@heroicons/react/24/outline";
import { Collapse, Steps } from "antd";
import { cn } from "@/utils/cn";
import { useTranslations } from "next-intl";
import { useState } from "react";
import styled from "styled-components";
import Button from "../Customized/Button";

const CustomCollapse = styled(Collapse)`
  background-color: white;

  & .ant-collapse-header {
    padding-left: 24px !important;
    padding-right: 24px !important;
    align-items: center !important;
  }

  /* Hide the arrow icon */
  & .ant-collapse-expand-icon {
    display: none !important;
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
  const t = useTranslations("Cart");
  const [collapseOpen, setCollapseOpen] = useState(false);

  const handleCollapseChange = (key: string | string[]) => {
    const keys = Array.isArray(key) ? key : [key];
    setCollapseOpen(keys.length > 0);
  };

  const STEPS = [
    {
      title: t("stepAddBacklink"),
      status: "process",
      description: (
        <div
          dangerouslySetInnerHTML={{
            __html: t("stepsDescription1"),
          }}
        ></div>
      ),
    },
    {
      title: t("stepPayment"),
      status: "process",
      description: (
        <div
          dangerouslySetInnerHTML={{
            __html: t("stepsDescription2"),
          }}
        ></div>
      ),
    },
    {
      title: t("stepFulfillment"),
      status: "process",
      description: (
        <div
          dangerouslySetInnerHTML={{
            __html: t("stepsDescription3"),
          }}
        ></div>
      ),
    },
  ];
  const collapseItems = [
    {
      key: 1,
      label: (
        <div className="flex gap-[16px]">
          <div className="flex-1">
            <p
              style={{ marginBottom: 0 }}
              className="text-[16px] leading-22 text-gray-700 font-semibold"
            >
              {t("stepsDetailsTitle")}
            </p>
          </div>
        </div>
      ),
      extra: (
        <Button
          icon={
            <ChevronUpIcon
              className={cn(
                "h-[16px] w-[16px] transition-all",
                collapseOpen ? "rotate-0" : "rotate-180!",
              )}
            />
          }
          className="h-[40px] w-[40px] min-w-[40px]"
        />
      ),
      children: (
        <div className="text-[#354252]">
          <div
            style={{ marginBottom: 10 }}
            className="font-semibold text-24 leading-[38px]"
          >
            {t("stepsTitle")}
          </div>
          {/* @ts-ignore */}
          <StyledSteps direction="vertical" size="small" items={STEPS} />
          <div>
            <div
              style={{ marginBottom: 10 }}
              className="font-semibold text-[24px] leading-[38px]"
            >
              {t("questionsTitle")}
            </div>
            <div className="leading-[22px] text-14 mt-2">
              {t("stepsContact")}
            </div>
            <div className="flex gap-[16px] mt-4">
              <a href="tel:+49022237960039" className="w-full">
                <Button
                  $color="#F5F8FA"
                  size="large"
                  className="w-full !font-semibold text-14 leading-18"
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
      ),
    },
  ];

  return (
    <div>
      <CustomCollapse
        ghost
        activeKey={collapseOpen ? 1 : undefined}
        onChange={handleCollapseChange}
        items={collapseItems}
      />
    </div>
  );
};

export default CartOrderSteps;
