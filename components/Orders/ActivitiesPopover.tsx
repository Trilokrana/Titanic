import { BellIcon, SearchIcon, XIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { useTheme } from "@/components/theme-provider";
import { ActivityConfigs, statusColors } from "@/data/activities";
import { IActivityLog } from "@/types/order";
import Axios from "@/utils/axios";
import { extractAcronymsFromURL, howLongAgo } from "@/utils/functions";
import supabase from "@/utils/supabase";
import {
  InputProps,
  Popover,
  PopoverProps,
  Tooltip,
  message,
  notification,
} from "antd";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Inter } from "next/font/google";

import { useEffect, useState } from "react";
import Button from "../Customized/Button";
import Input from "../Customized/Input";
import styled from "styled-components";
import { EnvelopeOpenIcon } from "@heroicons/react/24/outline";
import { useRouter } from "@/i18n/routing";

const inter = Inter({ subsets: ["latin"] });

interface CustomInputProps extends InputProps {
  darkMode?: boolean;
}

const CustomInput = styled(Input)<CustomInputProps>`
  & input {
    background-color: transparent !important;
    &::placeholder {
      color: ${({ darkMode }) =>
        darkMode ? "#cecfd280 !important" : "#34405480 !important"};
    }
  }
  & .ant-select-selection-placeholder {
    color: ${({ darkMode }) =>
      darkMode ? "#cecfd280 !important" : "#34405480 !important"};
  }
`;

export default function ActivitiesPopover(props: PopoverProps) {
  const [api, contextHolder] = notification.useNotification();

  const router = useRouter();
  const t = useTranslations("NavBar");

  const { customer, activities, setActivities } = useShared();
  const { darkMode } = useTheme();

  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);

  const handleActivityClick = (activity: IActivityLog) => () => {
    Axios.post("/api/v2/customer/mark-activity-seen", {
      activityId: activity.ID,
    });

    let _index = activities?.findIndex((a) => a.ID === activity.ID);
    if (_index > -1) {
      let _newActivities = [...activities];
      _newActivities[_index].SEEN = true;
      setActivities(_newActivities);
      const unseen = _newActivities?.filter((a) => !a.SEEN)?.length;
      setCount(unseen);
    }

    setOpen(false);

    router.push(`/orders/${activity.ORDER_ID}`);
  };

  const handleMarkAllRead = () => {
    setActivities(activities.map((a) => ({ ...a, SEEN: true })));
    setCount(0);
    Axios.post("/api/v2/customer/mark-all-activities-read");
  };

  const getConfigTitle = (activity: IActivityLog) => {
    let title = activity.ACTIVITY_TYPE + "_" + activity.ACTIVITY_STATUS;
    if (activity.ACTIVITY_REASON?.length) {
      title += "_" + activity.ACTIVITY_REASON;
    }
    return title;
  };

  const openNotification = (noti: IActivityLog) => {
    if (noti.SEEN == true) {
      return;
    }

    api.open({
      message: false,
      style: {
        padding: "0px 40px 0px 0px",
        width: 400,
      },
      onClick: handleActivityClick(noti),
      duration: 5,
      description: (
        <div className={clsx("p-[16px] flex flex-col gap-[16px]")}>
          <div className="flex justify-between">
            <div className="flex items-center">
              <div className="w-[20px]">
                <div
                  className={clsx(
                    "w-[8px] min-w-[8px] h-[8px] bg-primary rounded-full",
                    { "opacity-0": noti.SEEN }
                  )}
                ></div>
              </div>

              <div className="h-[40px] w-[40px] bg-secondary border-[0.75px] border-opacity-[0.08] border-[#101828] rounded-full flex items-center justify-center">
                {extractAcronymsFromURL(noti.PRODUCT)}
              </div>

              <div className="pl-[12px] text-content text-14 leading-20">
                <div className="font-semibold">{noti.PRODUCT}</div>
                <div className={clsx("", inter.className)}>{noti.ORDER_ID}</div>
              </div>
            </div>

            <div className={clsx("text-14 text-[#475467]", inter.className)}>
              {howLongAgo(noti.CREATED_AT)}
            </div>
          </div>

          <div
            className={clsx(
              "pl-[20px] text-14 leading-20 text-content",
              inter.className
            )}
          >
            <span>
              {t(
                // @ts-ignore
                ActivityConfigs?.[getConfigTitle(noti)]?.title
              )}
            </span>
            {": "}
            <span
              className="font-bold"
              style={{
                color: statusColors[noti.ACTIVITY_STATUS],
              }}
            >
              {t(noti.ACTIVITY_STATUS)}
            </span>
          </div>
        </div>
      ),
    });
  };

  const getLatestActivitiesByOrderId = (
    dataArray: IActivityLog[]
  ): IActivityLog[] =>
    Object.values(
      dataArray.reduce<Record<string, IActivityLog>>((acc, current) => {
        const { ORDER_ID, CREATED_AT } = current;

        if (
          !acc[ORDER_ID] ||
          new Date(CREATED_AT) > new Date(acc[ORDER_ID].CREATED_AT)
        ) {
          acc[ORDER_ID] = current;
        }

        return acc;
      }, {})
    );

  const fetchActivities = async (notificationIds?: any[]) => {
    let res = await Axios.post("/api/v2/customer/get-activities", {
      page,
      search,
    });
    if (res.data?.data?.length) {
      const latest = getLatestActivitiesByOrderId(res.data.data);
      const unseen = latest.filter((activity) => !activity.SEEN);
      setCount(unseen.length);
      setActivities(latest);

      if (notificationIds?.length) {
        let notificationActivities = res.data.data?.filter((a: IActivityLog) =>
          notificationIds?.includes(a.ID)
        );
        for (let i = 0; i < notificationActivities.length; i++) {
          openNotification(notificationActivities[i]);
        }
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      fetchActivities();
    }
  }, [loading]);

  useEffect(() => {
    setLoading(true);
  }, [search]);

  useEffect(() => {
    if (!customer?.ID) return;

    supabase
      .channel("customer-activities-changes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "order_activities",
          filter: "CUSTOMER_ID=eq." + customer?.ID,
        },
        (record) => {
          let notificationIds = [record.new.ID];

          fetchActivities(notificationIds);
        }
      )
      .subscribe();
  }, [customer?.ID]);

  return (
    <>
      {contextHolder}
      <Popover
        open={open}
        onOpenChange={(_open) => setOpen(_open)}
        styles={{ body: { padding: 0 } }}
        placement="bottomRight"
        className="relative"
        content={
          <div
            className="w-[360px]"
            style={{
              boxShadow:
                "0 6px 16px 0 rgba(0, 0, 0, 0.08),0 3px 6px -4px rgba(0, 0, 0, 0.12),0 9px 28px 8px rgba(0, 0, 0, 0.05)",
            }}
          >
            <div className="h-[72px] px-[24px] flex items-center justify-between">
              <div className="flex items-center gap-[8px]">
                <div className="text-content text-18 leading-[28px] font-semibold">
                  {t("Activities")}
                </div>
                <div
                  className={clsx(
                    "h-[22px] w-[28px] border-spacing-2 border border-[#D0D5DD] rounded-[6px] text-12 font-medium flex items-center justify-center",
                    inter.className
                  )}
                >
                  {activities?.filter((a) => !a.SEEN)?.length}
                </div>
              </div>

              <div className="flex gap-[12px]">
                <Tooltip title="Mark all as read">
                  <div
                    className="h-[32px] w-[32px] min-w-[32px] rounded-[6px] border border-[#EEF0F3] flex items-center justify-center cursor-pointer"
                    onClick={handleMarkAllRead}
                  >
                    <EnvelopeOpenIcon className="h-[15px] w-[15px] stroke-[2px] stroke-[#354252] dark:stroke-content" />
                  </div>
                </Tooltip>

                <div
                  className="h-[32px] w-[32px] min-w-[32px] rounded-[6px] border border-[#EEF0F3] flex items-center justify-center cursor-pointer"
                  onClick={() => setOpen(false)}
                >
                  <XIcon className="stroke-[#354252] dark:stroke-content" />
                </div>
              </div>
            </div>
            {activities?.length ? (
              <>
                <div className="px-[16px] pb-[12px]">
                  <div className="w-full h-[44px] px-[14px] py-[10px] rounded-[8px] border border-[#D0D5DD] flex items-center">
                    <CustomInput
                      darkMode={darkMode}
                      prefix={<SearchIcon className="dark:stroke-content" />}
                      placeholder={t("Search")}
                      className="px-0 !bg-transparent"
                      variant="borderless"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="max-h-[60vh] overflow-y-auto scrollbar-hidden">
                  {activities.map((item, index, arr) => (
                    <div
                      key={index}
                      onClick={handleActivityClick(item)}
                      className={clsx(
                        "cursor-pointer p-[16px] flex flex-col gap-[16px] hover:bg-secondary hover:bg-opacity-50",
                        {
                          "border-b border-[#EAECF0] dark:border-[#1d222e]":
                            index < arr.length,
                        }
                      )}
                    >
                      <div className="flex justify-between">
                        <div className="flex items-center">
                          <div className="w-[20px]">
                            <div
                              className={clsx(
                                "w-[8px] min-w-[8px] h-[8px] bg-primary rounded-full",
                                { "opacity-0": item.SEEN }
                              )}
                            ></div>
                          </div>

                          <div className="h-[40px] w-[40px] bg-secondary dark:bg-outline-2 dark:bg-opacity-50 border-[0.75px] border-opacity-[0.08] border-[#101828] rounded-full flex items-center justify-center">
                            {extractAcronymsFromURL(item.PRODUCT)}
                          </div>

                          <div className="pl-[12px] text-content text-14 leading-20">
                            <div className="font-semibold">{item.PRODUCT}</div>
                            <div className={clsx("", inter.className)}>
                              {item.ORDER_ID}
                            </div>
                          </div>
                        </div>

                        <div
                          className={clsx(
                            "text-14 text-[#475467] dark:text-content dark:opacity-80",
                            inter.className
                          )}
                        >
                          {howLongAgo(item.CREATED_AT)}
                        </div>
                      </div>

                      <div
                        className={clsx(
                          "pl-[20px] text-14 leading-20 text-content",
                          inter.className
                        )}
                      >
                        <span>
                          {t(
                            // @ts-ignore
                            ActivityConfigs?.[getConfigTitle(item)]?.title
                          )}
                        </span>
                        {": "}
                        <span
                          className="font-bold"
                          style={{
                            color: statusColors[item.ACTIVITY_STATUS],
                          }}
                        >
                          {t(item.ACTIVITY_STATUS)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[100px] pb-[30px] px-[16px] flex items-center justify-center">
                <span className="text-14 text-content">
                  {t("No activities so far")}
                </span>
              </div>
            )}
          </div>
        }
      >
        <Button
          icon={
            <BellIcon className="h-[22px] min-w-[22px] w-[22px] stroke-content" />
          }
          className="!bg-transparent !shadow-none ring-offset-0 h-[40px] w-[40px] flex justify-center items-center border !border-outline-2 hover:!border-white hover:!bg-white dark:hover:!bg-[#1E2844]"
        ></Button>
        {count ? (
          <span
            className={clsx(
              "h-[16px] text-10 bg-primary text-[#fff] dark:bg-[#3E4FEA] absolute -top-[6px] -right-[6px] flex items-center justify-center font-extrabold rounded-full",
              {
                "w-[16px]": count <= 9,
                "px-[4px] min-w-[16px]": count > 9,
              }
            )}
          >
            {count}
          </span>
        ) : (
          <></>
        )}
      </Popover>
    </>
  );
}
