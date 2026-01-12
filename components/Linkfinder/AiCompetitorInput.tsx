"use client";
import { useTheme } from "@/components/theme-provider";
import { removeDomainProtocol } from "@/utils/functions";
import { LoadingOutlined } from "@ant-design/icons";
import { GlobeAltIcon, PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { Button, Spin } from "antd";
import clsx from "clsx";
import Spinner from "@/components/Customized/Spinner";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import Show from "../Others/Show";
import { useMessage } from "@/hooks/useMessage";

const StyledButton = styled.button`
  opacity: 0;
  animation: fadeIn 2s forwards;

  @keyframes fadeIn {
    to {
      opacity: 1;
    }
  }
  &:hover {
    transform: scale(1.05);
  }
`;

interface IAiCompetitorInputProps {
  onAddCompetitor: (competitor: string, clearInput: () => void) => void;
  isLoadingAddCompetitor: boolean;
  isLoadingBacklinks: boolean;
  showSubmitBtn: boolean;
  onFindBacklinks: () => void;
}

const AiCompetitorInput: React.FC<IAiCompetitorInputProps> = ({
  onAddCompetitor,
  isLoadingAddCompetitor,
  isLoadingBacklinks,
  showSubmitBtn,
  onFindBacklinks,
}: any) => {
  const t = useTranslations("global");
  const { darkMode } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputFocused, setInputFocused] = useState<boolean>(false);
  const [competitor, setCompetitor] = useState("");
  const message = useMessage();

  const handleAddCompetitor = () => {
    if (competitor?.length) {
      onAddCompetitor(competitor, () => setCompetitor(""));
    } else {
      message.info("Please enter a competitor!");
    }
  };

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, []);

  return (
    <div className="flex flex-col items-center gap-[36px]">
      <div className="h-[48px] flex items-center gap-[12px]">
        <div
          className={clsx(
            "px-[14px] h-[48px] w-[370px] rounded-[8px] border-[2px] border-[#3e4fea] dark:border-[#E1FF00] border-opacity-80 flex items-center backdrop-blur-[2px]",
            {
              "shadow-custom-yellow": darkMode && inputFocused,
              "shadow-custom-blue": !darkMode && inputFocused,
            }
          )}
        >
          <input
            ref={inputRef}
            placeholder={t("Example: domaincom")}
            className="flex-1 text-14 font-medium bg-transparent text-content placeholder-gray-400 dark:placeholder-[#CECFD280] outline-0"
            value={competitor}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            onChange={(e) => {
              setCompetitor(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleAddCompetitor();
              }
            }}
          />
        </div>
        <StyledButton
          className="h-full px-[10px] flex gap-2 items-center justify-center rounded-[8px] text-14 border border-[#3D50EA] text-[#3D50EA] dark:border-[#E1FF00] dark:text-[#E1FF00] font-bold"
          onClick={handleAddCompetitor}
          disabled={isLoadingAddCompetitor}
        >
          <Show IF={isLoadingAddCompetitor}>
            <Spin
              indicator={
                <LoadingOutlined
                  spin
                  className="text-[#3D50EA] dark:text-[#E1FF00]"
                />
              }
              size="small"
            />
          </Show>
          {t("Add")}
        </StyledButton>

        <Show IF={showSubmitBtn}>
          <StyledButton
            style={{
              boxShadow: darkMode
                ? "0px 0px 10px 1px #E1FF00B2"
                : "0px 0px 10px 1px #3E4FEAB2",
            }}
            className="w-[145px] h-full px-[14px] flex gap-2 items-center justify-center rounded-[8px] text-white! dark:text-[#161B26]! text-14 font-bold bg-[#3e4fea] dark:bg-[#E1FF00]"
            onClick={() => onFindBacklinks()}
            disabled={isLoadingBacklinks}
          >
            <Show IF={isLoadingBacklinks}>
              <Spin
                indicator={
                  <LoadingOutlined
                    spin
                    className="text-[#3D50EA] dark:text-[#E1FF00]"
                  />
                }
                size="small"
              />
            </Show>
            {t("Find Backlinks")}
          </StyledButton>
        </Show>
      </div>
    </div>
  );
};

export default AiCompetitorInput;
