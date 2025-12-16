import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { Button, InputNumber, Popover } from "antd";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

type IOption = {
  min: number;
  max: number;
};

interface PriceFilterDropdownProps {
  label: string;
  options: IOption;
  onOptionsChange: (updatedOptions: IOption) => void;
}

export default function PriceFilterDropdown({
  label,
  options,
  onOptionsChange,
}: PriceFilterDropdownProps) {
  const t = useTranslations("Dashboard");

  const [inputVal, setInputVal] = useState(options);

  const onChange = (key: "min" | "max") => (val: any) => {
    setInputVal((curr) => {
      curr[key] = val;
      return { ...curr };
    });
  };

  const handleApply = () => {
    onOptionsChange(inputVal);
  };

  useEffect(() => {
    setInputVal(options);
  }, [options]);

  return (
    <Popover
      arrow
      placement="bottom"
      trigger={["click"]}
      styles={{
        body: {
          padding: 0,
          boxShadow: "none",
        },
      }}
      classNames={{
        body: "shadow-md rounded-lg bg-white border border-gray-200 shadow whitespace-nowrap w-[240px] text-14 text-gray-700",
      }}
      content={
        <div className="flex flex-col gap-3 p-2">
          <div className="flex gap-2">
            <InputNumber
              min={0}
              value={inputVal.min}
              onChange={onChange("min")}
              placeholder={t("Min")}
              className="w-full"
            />
            <InputNumber
              max={99999}
              value={inputVal.max}
              onChange={onChange("max")}
              placeholder={t("Max")}
              className="w-full"
            />
          </div>
          <Button type="default" onClick={handleApply}>
            Apply
          </Button>
        </div>
      }
    >
      <Button className="text-14 flex h-[40px] items-center justify-between overflow-hidden rounded-[8px] bg-white px-[14px]">
        <div className="mr-[10px] flex items-center">
          {options.min > 0 || options.max < 99999 ? (
            <span className="text-10 bg-primary mr-2 -ml-1 flex h-4 w-4 items-center justify-center rounded-full font-semibold text-white">
              {" "}
            </span>
          ) : null}
          <span>{t(label)}</span>
        </div>

        <ChevronDownIcon className="text-content h-[16px] w-[16px] stroke-[2px]" />
      </Button>
    </Popover>
  );
}
