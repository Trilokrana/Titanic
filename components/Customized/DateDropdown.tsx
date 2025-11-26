import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { DatePicker, Popover } from "antd";
import { RangePickerProps } from "antd/es/date-picker";
import {useTranslations} from "next-intl";
import Button from "./Button";
import { cn } from "@/utils/cn";

const { RangePicker } = DatePicker;

export default function DateDropdown({
  className,
  ...props
}: RangePickerProps) {
  const t = useTranslations("Dashboard");

  return (
    <Popover
      arrow
      placement="bottom"
      trigger={["click"]}
      overlayInnerStyle={{ padding: 0, boxShadow: "none" }}
      overlayClassName="shadow-md rounded-lg bg-white border border-gray-200 shadow whitespace-nowrap w-[280px] text-14 text-gray-700"
      content={
        <div className="px-3 py-3">
          <RangePicker {...props} className="w-full" />
        </div>
      }
    >
      <Button
        className={cn(
          "overflow-hidden h-[40px] text-14 bg-white px-[14px] rounded-[8px] flex justify-between items-center relative",
          className
        )}
      >
        <div className="w-full flex items-center justify-between mr-[10px]">
          {/* {selectedOptions.length ? (
          <span className="h-4 w-4 text-10 font-semibold -ml-1 mr-2 flex justify-center items-center text-white bg-primary rounded-full">
            {selectedOptions.length}
          </span>
        ) : null} */}
          <span>{t("Date")}</span>
        </div>

        <ChevronDownIcon className="h-[16px] w-[16px] stroke-[2px] text-content" />
      </Button>
    </Popover>
  );
}
