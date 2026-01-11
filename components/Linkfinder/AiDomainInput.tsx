"use client";
import { useShared } from "@/context/SharedContext";
import { contains, extractDomainExtension } from "@/utils/functions";
import { AutoComplete, Input, Modal } from "antd";
import clsx from "clsx";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Inter } from "next/font/google";
import { useLocale, useTranslations } from "next-intl";
import { AhrefSupportedCountries, Countries } from "@/data/countries";
import { SearchIcon } from "../Icons";
import { URL_REGEX } from "@/utils/regex";
import { useTheme } from "../theme-provider";
import { useMessage } from "@/hooks/useMessage";

const inter = Inter({ subsets: ["latin"] });

const CustomAutoComplete = styled(AutoComplete)<{ $darkmode: boolean }>`
  flex: 1;
  width: 100% !important;

  & .ant-select-selector {
    padding: 0 !important;
    background: transparent !important;
    border: none !important;
  }

  & .ant-select-selection-search {
    inset-inline-start: 0px !important;
  }
  & input {
    font-size: 14px !important;
    font-weight: 400 !important;
    box-shadow: none !important;
    &::placeholder {
      color: ${({ $darkmode }) =>
        $darkmode ? "#cecfd280 !important" : "#34405480 !important"};
    }
  }
  & .ant-select-selection-placeholder {
    padding-left: 14px !important;
    color: ${({ $darkmode }) =>
      $darkmode ? "#cecfd280 !important" : "#34405480 !important"};
  }
`;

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

const StyledInput = styled(Input)`
  outline: none;
  input {
    background: transparent;
  }
`;

const AiDomainInput = ({ data, onTarget, freeLimitExceeded }: any) => {
  const t = useTranslations("LinkFinderAI");
  const { customer } = useShared();
  const { themeKey } = useTheme();
  const darkmode = themeKey === "dark";
  const [inputFocused, setInputFocused] = useState<boolean>(false);
  const [inputStarted, setInputStarted] = useState(false);
  const [typingRegion, setTypingRegion] = useState(false);
  const [showSubmitBtn, setShowSubmitBtn] = useState(false);
  const [regionSearch, setRegionSearch] = useState("");
  const [inputData, setInputData] = useState({
    region: "DE",
    target: "",
  });
  const message = useMessage();

  const getTargetOptions = () => {
    return [...(customer.PROJECTS ?? []), ...(customer.ARCHIVED_PROJECTS ?? [])]
      ?.filter((p) => contains(p, inputData.target))
      .map((p) => ({
        value: p,
        label: (
          <div className="h-[34px] flex items-center gap-[8px]">
            <img
              height={24}
              width={24}
              alt=""
              src={`https://icon.horse/icon/${p}`}
              className={clsx(
                "bg-gray-100 h-[24px] w-[24px] p-[5px] rounded-full",
                {
                  "dark:bg-[#FFFFFF1A]": true,
                }
              )}
            />
            <div
              className={clsx(
                "text-16 font-medium flex flex-1 justify-between dark:text-[#fff]",
                inter.className
              )}
            >
              <span>{p}</span>
            </div>
          </div>
        ),
      }));
  };

  const getRegionOptions = () => {
    return AhrefSupportedCountries?.filter((c) =>
      contains(c.country_name, regionSearch)
    ).map((c) => ({
      value: c.country_code,
      label: (
        <div className="h-[34px] flex items-center gap-[8px]">
          <Image
            height={20}
            width={20}
            alt=""
            className="h-[20px] min-w-[20px] w-[20px] rounded-full object-cover border-[1.5px] border-[#253662]"
            src={`/assets/svg/flags-icons/${c.country_code.toLowerCase()}.svg`}
          />
          <div className={"text-14 font-medium truncate dark:text-[#fff]"}>
            {c.country_name}
          </div>
        </div>
      ),
    }));
  };

  const handleSubmit = () => {
    if (
      customer.EMAIL === "shop@candyjewels.ch" &&
      60 <= customer.MONTHLY_AI_CREDITS_USED
    ) {
      return Modal.info({
        title: "Insufficient Credits",
        content:
          "You've used up your 60 Monthly Linkfinder AI credits! We hope you enjoyed it!",
        okButtonProps: {
          type: "default",
        },
      });
    }

    if (freeLimitExceeded) {
      return;
    }

    if (!inputData.target?.includes(".")) {
      return message.info("Please enter a valid domain!");
    }

    if (inputData?.target?.length && inputData?.region?.length) {
      onTarget(inputData.target, inputData.region?.toLowerCase());
    } else {
      if (!inputData?.target?.length) {
        message.info("Please enter a target URL / Domain!");
      }
      if (!inputData?.region?.length) {
        message.info("Please select a region!");
      }
    }
  };

  useEffect(() => {
    if (data.target !== inputData.target) {
      setInputData({ ...inputData, target: data.target });
    }
  }, [data]);

  useEffect(() => {
    if (!inputData?.target?.length) return;
    let extension = extractDomainExtension(inputData.target);

    if (inputData.target?.includes(".") && extension?.length) {
      let country = Countries.find(
        (c) => c.country_code.toLowerCase() === extension?.toLowerCase()
      );
      if (!!country?.country_code) {
        if (country?.country_code === "IO") {
          setInputData({ ...inputData, region: "DE" });
        } else {
          setInputData({ ...inputData, region: country.country_code });
        }
      } else {
        setInputData({ ...inputData, region: "DE" });
      }
    }

    if (inputData.target?.length && !inputStarted) {
      setInputStarted(true);
    }
    if (inputData.target?.includes(".")) {
      if (URL_REGEX.test(inputData.target?.trim() as string)) {
        setShowSubmitBtn(true);
      }
    }
  }, [inputData.target]);

  return (
    <div className="h-[48px] flex items-center gap-[12px]">
      <div
        className={clsx(
          "h-[48px] w-[400px] rounded-[8px] border-[2px] border-[#3e4fea] dark:text-brand dark:border-brand border-opacity-80 flex items-center backdrop-blur-[2px]",
          {
            "shadow-custom-yellow": darkmode && inputFocused,
            "shadow-custom-blue": !darkmode && inputFocused,
          }
        )}
      >
        <CustomAutoComplete
          $darkmode={darkmode}
          className="h-full flex-1 text-14 font-medium text-content placeholder-content dark:placeholder-[#CECFD280] outline-0 "
          options={getTargetOptions()}
          searchValue={inputData.target}
          value={inputData.target}
          popupMatchSelectWidth={324}
          classNames={{
            popup: {
              root: "linkfinder-dropdown",
            },
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSubmit();
            }
          }}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          onSelect={(val) =>
            setInputData({ ...inputData, target: val as string })
          }
          onSearch={(text) =>
            setInputData({ ...inputData, target: text as string })
          }
        >
          <Input
            placeholder={t("SEARCH_PLACEHOLDER")}
            className="!border-none !bg-transparent !h-[44px] !outline-none !shadow-none"
          />
        </CustomAutoComplete>

        {inputStarted && (
          <div
            className={clsx(
              "fade-in h-[24px] border-l border-content dark:border-[#DCDDDF] flex items-center w-[74px]",
              {
                "!w-[200px]": typingRegion,
              }
            )}
          >
            {!typingRegion ? (
              <div
                className="px-3 flex items-center gap-[8px] cursor-pointer"
                onClick={() => {
                  setTypingRegion(true);
                }}
              >
                <Image
                  width={20}
                  height={20}
                  alt={inputData.region}
                  className="h-[20px] min-w-[20px] w-[20px] rounded-full object-cover border-[1.5px] border-[#253662]"
                  src={`/assets/svg/flags-icons/${inputData.region.toLowerCase()}.svg`}
                />
                <span className="text-16 text-content dark:text-[#DCDDDF] font-medium dark:font-normal">
                  {inputData.region}
                </span>
              </div>
            ) : (
              <div className="w-full flex-1 flex items-center gap-[5px]">
                <CustomAutoComplete
                  $darkmode={darkmode}
                  autoFocus
                  defaultOpen
                  onBlur={() => {
                    setRegionSearch("");
                    setTypingRegion(false);
                  }}
                  className="h-full flex-1 text-14 font-medium text-content placeholder-content dark:placeholder-[#CECFD280] outline-0 "
                  options={getRegionOptions()}
                  popupClassName="linkfinder-dropdown"
                  onSelect={(val) => {
                    setInputData({ ...inputData, region: val as string });
                    setRegionSearch("");
                    setTypingRegion(false);
                  }}
                  onSearch={(text) => setRegionSearch(text)}
                >
                  <StyledInput
                    prefix={
                      <SearchIcon className="h-[16px] w-[16px] stroke-[#8A8D95]" />
                    }
                    placeholder="Search"
                    className="!border-none !bg-transparent !h-[44px] !outline-none !shadow-none"
                  />
                </CustomAutoComplete>
              </div>
            )}
          </div>
        )}
      </div>
      <StyledButton
        style={{
          boxShadow: showSubmitBtn
            ? darkmode
              ? "0px 0px 10px 1px #E1FF00B2"
              : "0px 0px 10px 1px #3E4FEAB2"
            : "none",
        }}
        className={clsx(
          "w-[145px] h-full px-[14px] rounded-[8px] text-white! dark:text-[#161B26]! text-14 font-bold bg-[#3e4fea] dark:bg-[#E1FF00]",
          {
            hidden: !showSubmitBtn,
          }
        )}
        onClick={handleSubmit}
      >
        {!customer.PROJECTS?.includes(inputData.target)
          ? t("Create project!")
          : t("Continue")}
      </StyledButton>
    </div>
  );
};

export default AiDomainInput;
