import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { Button, InputNumber, Popover } from "antd";
import {useTranslations} from "next-intl";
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
  const { t } = useTranslation("global");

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
      overlayInnerStyle={{ padding: 0, boxShadow: "none" }}
      overlayClassName="shadow-md rounded-lg bg-white border border-gray-200 shadow whitespace-nowrap w-[240px] text-14 text-gray-700"
      content={
        <div className="flex flex-col p-2 gap-3">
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
      <Button className="overflow-hidden h-[40px] text-14 bg-white px-[14px] rounded-[8px] flex justify-between items-center">
        <div className="flex items-center mr-[10px]">
          {options.min > 0 || options.max < 99999 ? (
            <span className="h-4 w-4 text-10 font-semibold -ml-1 mr-2 flex justify-center items-center text-white bg-primary rounded-full">
              {" "}
            </span>
          ) : null}
          <span>{t(label)}</span>
        </div>

        <ChevronDownIcon className="h-[16px] w-[16px] stroke-[2px] text-content" />
      </Button>
    </Popover>
  );
}
