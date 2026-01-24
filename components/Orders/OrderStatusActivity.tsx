import { CompletedIcon, InfoIcon, SupportIcon } from "@/components/Icons";
import {
  ActivityConfigs,
  ActivitySteps,
  statusColors,
} from "@/data/activities";
import { IActivityLog, IOrderDetails } from "@/types/order";
import { getOrdinal } from "@/utils/functions";
import { Tooltip } from "antd";
import clsx from "clsx";
import moment from "moment";
import { useTranslations, useLocale } from "next-intl";
import Button from "../Customized/Button";

type ILogs = {
  title: string;
  date?: string | null;
  type: string | "COMPLETED" | "IN_PROGRESS" | "ACTION_REQUIRED" | "PENDING";
  onClick?: null | (() => void);
  tooltip?: string;
  showInfoIcon?: boolean;
  showCheckIcon?: boolean;
  hideType?: boolean;
  hideStep?: boolean;
};

export default function OrderStatusActivity({
  order,
  onPersonalize,
  onAction,
  activities,
  isPrProduct,
}: {
  order: IOrderDetails;
  onPersonalize?: () => void;
  onAction?: () => void;
  activities: IActivityLog[];
  isPrProduct: boolean;
}) {
  const t = useTranslations("global");
  const lang = useLocale();

  const _ActivityConfigs = {
    ...ActivityConfigs,
    CUSTOMIZATION_ACTION_REQUIRED: {
      ...ActivityConfigs["CUSTOMIZATION_ACTION_REQUIRED"],
      onClick: !!isPrProduct ? undefined : onPersonalize,
    },
    CONTACTING_PUBLISHER_ACTION_REQUIRED_PUBLISHER_REJECTED: {
      ...ActivityConfigs[
        "CONTACTING_PUBLISHER_ACTION_REQUIRED_PUBLISHER_REJECTED"
      ],
      onClick: onAction,
    },
    CONTACTING_PUBLISHER_ACTION_REQUIRED_PUBLISHER_NOT_RESPONDING: {
      ...ActivityConfigs[
        "CONTACTING_PUBLISHER_ACTION_REQUIRED_PUBLISHER_NOT_RESPONDING"
      ],
      onClick: onAction,
    },
    CONFIRM_ALTERNATIVE_ACTION_REQUIRED: {
      ...ActivityConfigs["CONFIRM_ALTERNATIVE_ACTION_REQUIRED"],
      onClick: onAction,
    },
  };

  const hasStep = (step: string) => {
    return activities?.find((a) => a.ACTIVITY_TYPE === step) ?? false;
  };

  const getConfigs = (activity: IActivityLog) => {
    // get actvity title
    let title = activity.ACTIVITY_TYPE + "_" + activity.ACTIVITY_STATUS;

    if (activity.ACTIVITY_REASON?.length) {
      title += "_" + activity.ACTIVITY_REASON;
    }

    // @ts-ignore
    return _ActivityConfigs?.[title] ?? {};
  };

  const getRemainingSteps = () => {
    let steps = order.TEXT_APPROVAL
      ? ActivitySteps.TEXT_APPROVAL
      : ActivitySteps.NORMAL;
    return steps.filter(
      (s) => activities.findIndex((a) => a.ACTIVITY_TYPE === s) === -1
    );
  };

  const generateLog = () => {
    let logs: ILogs[] = [];

    let lastActivity = activities[activities.length - 1];
    let remainingSteps = getRemainingSteps();

    // if last activity was an alternative selected
    if (
      lastActivity.ACTIVITY_TYPE === "CONFIRM_ALTERNATIVE" &&
      lastActivity.ACTIVITY_STATUS === "COMPLETED"
    ) {
      remainingSteps = ["CONTACTING_PUBLISHER", ...remainingSteps];
    }

    for (let i = 0; i < activities.length; i++) {
      let activity = activities[i];

      // if order got cancelled, don't show alternative offered and confirm alternative activity
      if (
        order.COMMON_STATUS === "CANCELLED" &&
        ["ALTERNATIVES_OFFERED", "CONFIRM_ALTERNATIVE"].includes(
          activity.ACTIVITY_TYPE
        )
      ) {
        continue;
      }

      logs.push({
        ...getConfigs(activity),
        type: activity.ACTIVITY_STATUS,
        date: moment(activity.CREATED_AT).format("DD.MM.YY"),
        showInfoIcon: activity.ACTIVITY_STATUS === "ACTION_REQUIRED",
      });
    }

    if (order.COMMON_STATUS !== "CANCELLED") {
      for (let i = 0; i < remainingSteps.length; i++) {
        const step = remainingSteps[i];
        logs.push({
          // @ts-ignore
          ..._ActivityConfigs?.[step],
          // @ts-ignore
          tooltip: _ActivityConfigs?.[step]?.tooltip ?? null,
          type: "PENDING",
        });
      }
    }

    return logs;
  };

  return (
    <div className="flex flex-col gap-[16px] mb-[24px]">
      {generateLog().map((activity, i) => (
        <Tooltip
          key={i}
          title={
            <div className="text-12 leading-18">
              {activity?.tooltip ? t(activity.tooltip) : ""}
            </div>
          }
          color="#475467"
          styles={{
            body: {
              padding: "8px 12px",
              color: "#FFFFFF",
            },
          }}
          placement="left"
          open={activity?.tooltip ? undefined : false}
        >
          <div
            style={{ borderColor: statusColors[activity.type] }}
            className={clsx(
              "transition-all min-h-[56px] w-full py-[8px] pl-[16px] border-l-2 flex flex-col justify-between cursor-default",
              {
                "!text-[#98A2B3]": activity.type === "PENDING",
                "!cursor-pointer": !!activity?.onClick,
                "!border-[#98A2B3]": activity.title === "Cancelled",
              }
            )}
            onClick={() => {
              if (!!activity?.onClick) {
                activity.onClick();
              }
            }}
          >
            <div className="text-[15px] font-medium leading-24 flex items-center gap-[4px]">
              {activity.showInfoIcon && (
                <InfoIcon className="h-[20px] w-[20px]" />
              )}
              {activity.showCheckIcon && (
                <CompletedIcon className="h-[20px] w-[20px]" />
              )}
              {t(activity.title)}
            </div>

            <div className="whitespace-nowrap text-12 leading-[10px] flex items-end gap-[10px]">
              <span hidden={activity.hideStep}>
                {getOrdinal(i + 1, lang)} {t("Step")}
              </span>
              {activity?.date?.includes(".") && (
                <>
                  <span hidden={activity.hideStep}>|</span>
                  <span> {activity.date}</span>
                </>
              )}
              {activity.type !== "PENDING" && !activity.hideType && (
                <>
                  <span>|</span>
                  <span
                    style={{ color: statusColors[activity.type] }}
                    className="font-bold whitespace-nowrap"
                  >
                    {t(activity.type)}
                  </span>
                </>
              )}
            </div>
          </div>
        </Tooltip>
      ))}

      {order?.COMMON_STATUS === "FINISHED" &&
        moment().diff(order?.FULFILLMENTS?.[0].FULFILLED_AT, "minutes") >
          15 && (
          <Button
            id="launch-chat"
            $color="#F5F8FA"
            className="h-[45px] w-full border-0 rounded-[8px] flex items-center !text-content font-semibold gap-[4px]"
          >
            {t("Hilfe anfordern")}

            <SupportIcon />
          </Button>
        )}
    </div>
  );
}
