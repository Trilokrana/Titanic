"use client";

import { Checkbox, CheckboxProps } from "antd";
import { cn } from "@/utils/cn";
import { Spin } from 'antd';
import React, { useEffect, useState } from "react";
import styled from "styled-components";

const CustomCheckbox = styled(Checkbox)`
  & .ant-checkbox-checked .ant-checkbox-inner {
    background-color: #369f17 !important;
    border-color: #369f17 !important;
  }
`;

interface CheckButtonProps extends CheckboxProps {
  label: string | React.ReactNode;
  extra?: any;
  size?: "default" | "small";
  alignTop?: boolean;
}

export default function CheckButton({
  label,
  extra,
  size = "default",
  alignTop = false,
  ...props
}: CheckButtonProps) {
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleClick = () => {
    setChecked(!checked);
    // @ts-ignore
    props?.onClick();
  };

  useEffect(() => {
    setChecked(props.checked ?? false);
  }, [props.checked]);

  useEffect(() => {
    setTimeout(() => {
      setLoading(props.checked !== checked);
    }, 100);
  }, [props.checked, checked]);

  return (
    <div
      // @ts-ignore
      onClick={handleClick}
      className={cn(
        "py-[12px] px-[16px] flex items-center justify-between rounded-[12px] cursor-pointer transition-all",
        {
          "border border-[#E9EBEF] dark:border-white dark:border-opacity-20": !(
            checked || props?.checked
          ),
          "bg-secondary": checked || props?.checked,
        }
      )}
    >
      <div
        className={cn("flex", {
          "gap-[22px]": size === "default",
          "gap-[12px]": size === "small",
          "items-start": alignTop,
          "items-center": !alignTop,
        })}
      >
        {!loading ? (
          <CustomCheckbox
            onChange={(e) => setChecked(e.target.checked)}
            {...props}
            checked={checked}
          />
        ) : (
          <Spin />
        )}
        <span className="text-14 text-content">{label}</span>
      </div>

      <div
        className={cn("h-full flex", {
          "items-start leading-[22px]": alignTop,
          "items-center": !alignTop,
        })}
      >
        {extra}
      </div>
    </div>
  );
}
