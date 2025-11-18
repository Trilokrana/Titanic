import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { Button, TreeSelect } from "antd";
import {useTranslations} from "next-intl";
import { BaseSelectRef } from "rc-select";
import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";

type IOption = {
  value: string;
  label?: string;
  children: Array<{
    value: string;
    label?: string;
  }>;
};

interface MultilLevelFilterDropdownProps {
  label: string;
  options: IOption[];
  selectedOptions: string[];
  onOptionsChange: (updatedOptions: string[]) => void;
}

const CustomTreeSelect = styled(TreeSelect)`
  & .ant-select-selector {
    min-width: 170px;
    padding: 0 !important;
    border: 0 !important;
    background: transparent !important;
  }

  & .ant-select-selection-placeholder {
    left: 1.25rem !important;
    padding-top: 0.625rem;
    padding-bottom: 0.625rem;
    color: #475467 !important;
    font-weight: 400 !important;
  }

  & .ant-select-arrow {
    color: #475467 !important;
  }

  & .ant-select-selection-item {
    padding-left: 1.25rem !important;
    background: transparent !important;
  }

  & .ant-select-selection-item-content {
    overflow: visible;
  }
`;

export default function MultilLevelFilterDropdown({
  label,
  options,
  selectedOptions,
  onOptionsChange,
}: MultilLevelFilterDropdownProps) {
  const treeSelectRef = useRef<BaseSelectRef>(null);
  const { t } = useTranslation("global");
  const [search, setSearch] = useState("");
  const [optionsOriginal, setOptionsOriginal] = useState<IOption[]>([]);
  const [dropdownOptions, setDropdownOptions] = useState<IOption[]>([]);

  const onChange = (value: any) => {
    onOptionsChange(value);
  };

  const getOptions = () => {
    if (search.length) {
      return optionsOriginal.filter((opt) => opt.value.includes(search));
    }
    return optionsOriginal;
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) =>
    setSearch(e.target.value);

  useEffect(() => {
    setDropdownOptions([...getOptions()]);
  }, [search]);

  useEffect(() => {
    setDropdownOptions(options);
    setOptionsOriginal(options);
  }, [options]);

  return (
    <>
      <Button className="overflow-hidden h-[40px] text-14 bg-white px-[14px] rounded-[8px] flex justify-between items-center relative">
        <div className="flex items-center mr-[10px]">
          {selectedOptions.length ? (
            <span className="h-4 w-4 text-10 font-semibold -ml-1 mr-2 flex justify-center items-center text-white bg-primary rounded-full">
              {selectedOptions.length}
            </span>
          ) : null}
          <span>{t(label)}</span>
        </div>

        <ChevronDownIcon className="h-[16px] w-[16px] stroke-[2px] text-content" />
        <CustomTreeSelect
          value={selectedOptions}
          onChange={onChange}
          maxTagCount={0}
          maxTagPlaceholder={() => (
            <div className="flex items-center">
              {selectedOptions.length ? (
                <span className="h-4 w-4 text-10 font-semibold -ml-1 mr-2 flex justify-center items-center text-white bg-primary rounded-full">
                  {selectedOptions.length}
                </span>
              ) : null}
              <span>{t(label)}</span>
            </div>
          )}
          className="absolute opacity-0 bottom-0 left-0 right-0 w-full h-[40px] border-0 text-14 bg-secondary pr-5 rounded-md flex justify-between items-center"
          popupClassName="min-w-[240px]"
          placeholder={
            <div className="flex items-center">
              {selectedOptions.length ? (
                <span className="h-4 w-4 text-10 font-semibold -ml-1 mr-2 flex justify-center items-center text-white bg-primary rounded-full">
                  {selectedOptions}
                </span>
              ) : null}
              <span>{t(label)}</span>
            </div>
          }
          ref={treeSelectRef}
          showSearch={false}
          treeCheckable
          treeIcon={false}
          showCheckedStrategy="SHOW_PARENT"
          treeData={dropdownOptions.map((obj) => ({
            title: t(obj.label ?? ""),
            key: obj.value,
            value: obj.value,
            children: obj.children?.map((item) => ({
              title: t(item.label ?? ""),
              key: item.value,
              value: item.value,
            })),
          }))}
        />
      </Button>
    </>
  );
}
