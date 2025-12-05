"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/20/solid";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { Button, Checkbox, Popover } from "antd";
import { cn } from "@/utils/cn";
import { Input } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";

type IOption = {
  value: string;
  label?: string;
  checked: boolean;
};

interface FilterDropdownProps {
  label: string;
  options: IOption[];
  onOptionsChange: (updatedOptions: IOption[]) => void;
  enableTranslate?: boolean;
  className?: string;
  namespace?: string;
}

export default function FilterDropdown({
  label,
  options,
  onOptionsChange,
  enableTranslate = true,
  className = "",
  namespace = "Orders",
}: FilterDropdownProps) {
  const t = useTranslations(namespace);
  const [search, setSearch] = useState("");
  const [optionsOriginal, setOptionsOriginal] = useState<IOption[]>([]);
  const [dropdownOptions, setDropdownOptions] = useState<IOption[]>([]);

  const sortOptionsByTranslatedLabel = (options: IOption[]) => {
    // Clone the array to avoid mutating the original array
    const clonedOptions = [...options];

    // Sort the cloned array based on the translated label values
    clonedOptions.sort((a, b) => {
      const labelA = enableTranslate
        ? t(a.label ?? a.value)?.toLowerCase()
        : (a.label ?? a.value);
      const labelB = enableTranslate
        ? t(b.label ?? b.value)?.toLowerCase()
        : (b.label ?? b.value);
      return labelA.localeCompare(labelB);
    });

    return clonedOptions;
  };

  const handleCheck = (opt: IOption) => () => {
    let checkedOptValue = opt.value;
    let newData = JSON.parse(JSON.stringify(optionsOriginal));
    let _index = newData.findIndex((i: IOption) => i.value === checkedOptValue);

    if (_index !== -1) {
      newData[_index].checked = !newData[_index].checked;
    }

    setDropdownOptions([...getOptions()]);
    onOptionsChange(newData);
  };

  const getOptions = () => {
    let newData = JSON.parse(JSON.stringify(optionsOriginal));

    if (search.length) {
      return newData.filter((opt: any) =>
        t(opt.value)?.toLowerCase().includes(search?.toLowerCase()),
      );
    }
    return newData;
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) =>
    setSearch(e.target.value);

  useEffect(() => {
    setDropdownOptions([...getOptions()]);
  }, [search, optionsOriginal]);

  useEffect(() => {
    setOptionsOriginal(options || []);
  }, [options]);

  return (
    <Popover
      arrow
      placement="bottom"
      trigger={["click"]}
      styles={{ body: { padding: 0, boxShadow: "none" } }}
      overlayClassName="shadow-md rounded-lg bg-white border border-gray-200 shadow whitespace-nowrap w-[240px] text-14 text-gray-700"
      content={
        <div>
          <div className="p-2">
            <Input
              // @ts-ignore
              icon={MagnifyingGlassIcon}
              sizing="sm"
              className="block w-full text-sm text-gray-900 rounded-md bg-gray-50 focus:ring-blue-500"
              placeholder={`${enableTranslate ? t("Search") : "Search"} ${
                enableTranslate ? t(label) : label
              }`}
              onChange={handleSearch}
            />
          </div>

          <div className="max-h-[200px] overflow-auto flex flex-col items-start">
            {sortOptionsByTranslatedLabel(dropdownOptions).map((opt, index) => (
              <button
                className="py-1.5 px-3 text-start w-full cursor transition hover:bg-gray-200"
                key={index}
                onClick={handleCheck(opt)}
              >
                <Checkbox
                  checked={opt.checked}
                  onChange={() => {}}
                  className="!mr-3"
                />
                {enableTranslate
                  ? t(opt?.label ?? opt.value)
                  : (opt?.label ?? opt.value)}
              </button>
            ))}
          </div>
        </div>
      }
    >
      <Button
        className={cn(
          "overflow-hidden !h-[40px] text-14 bg-white px-[14px] rounded-[8px] flex justify-between items-center",
          className,
        )}
      >
        <div className="flex items-center mr-[10px]">
          {optionsOriginal?.filter((o) => o.checked)?.length ? (
            <span className="h-4 w-4 text-10 -ml-1 mr-2 flex justify-center items-center text-white bg-primary rounded-full leading-none">
              {optionsOriginal?.filter((o) => o.checked)?.length}
            </span>
          ) : null}
          <span>{enableTranslate ? t(label) : label}</span>
        </div>

        <ChevronDownIcon className="h-[16px] w-[16px] stroke-[2px] text-content" />
      </Button>
    </Popover>
  );
}
