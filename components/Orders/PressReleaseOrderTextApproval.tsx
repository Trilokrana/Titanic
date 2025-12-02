import {
  CompletedIcon,
  CopyIcon,
  ExportIcon2,
  InfoIcon,
} from "@/components/Icons";
import { IPressReleaseOrder } from "@/types/press-release";
import Axios from "@/utils/axios";
import { truncate } from "@/utils/functions";
import { ChevronUpIcon } from "@heroicons/react/24/outline";
import { Collapse, message } from "antd";
import clsx from "clsx";
import copy from "copy-to-clipboard";
import { useTranslations,useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../Customized/Button";

const CustomCollapse = styled(Collapse)`
  width: 100%;

  & .ant-collapse-header,
  & .ant-collapse-content-box {
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
  & .ant-collapse-header {
    padding-bottom: 0 !important;
    padding-top: 0 !important;
    align-items: center !important;
  }
  & .ant-collapse-extra {
    margin-top: 0px;
  }
`;

const LinkWrapper = styled.div`
  & button {
    opacity: 0;
    transition: all 0.2s;
  }
  &:hover button {
    opacity: 1;
  }
`;

export default function PressReleaseOrderTextApproval({
  order,
  onApprove,
  expand,
}: {
  order: IPressReleaseOrder;
  onApprove: (data: IPressReleaseOrder) => void;
  expand: boolean;
}) {
  const { t } = useTranslation("global");
  const [collapseOpen, setCollapseOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleApprove = async () => {
    await Axios.post("/api/v2/press-release/approve-content", {
      ORDER_ID: order.ID,
    }).then((res) => {
      if (res.data?.ID) {
        message.success("Content approved!");
        setCollapseOpen(false);
        onApprove({ ...order, CONTENT_APPROVED: true });
      }
    });
  };

  useEffect(() => {
    if (submitting) {
      handleApprove();
    }
  }, [submitting]);

  useEffect(() => {
    if (expand) {
      setCollapseOpen(true);
    }
  }, [expand]);

  return (
    <div className="text-content pb-[16px]">
      <div
        className={clsx("border rounded-[8px] px-[16px] pb-[16px]", {
          "text-[#FEC84B] border-[#FEC84B]": !order.CONTENT_APPROVED,
          "text-[#6CE9A6] border-[#6CE9A6]": order.CONTENT_APPROVED,
        })}
      >
        <CustomCollapse
          ghost
          activeKey={collapseOpen ? ["text-approval"] : []}
          onChange={(e) => setCollapseOpen(e?.includes("text-approval"))}
        >
          <Collapse.Panel
            showArrow={false}
            extra={
              <ChevronUpIcon
                className={clsx("h-[16px] w-[16px] transition-all rotate-0", {
                  "!rotate-180": !collapseOpen,
                })}
              />
            }
            key={"text-approval"}
            header={
              <div className="flex gap-[16px]">
                <div className="mt-[20px]">
                  {order.CONTENT_APPROVED ? <CompletedIcon /> : <InfoIcon />}
                </div>
                <div className="flex-1">
                  <div className="mt-[20px]">
                    <p className="text-[15px] leading-20 text-[#344054] font-semibold">
                      {order.CONTENT_APPROVED
                        ? t("Content has been approved")
                        : t("Text awaiting your approval")}
                    </p>

                    <p
                      className={clsx("font-semibold mt-2", {
                        "text-[#B54708]": !order.CONTENT_APPROVED,
                        "text-[#369F17]": order.CONTENT_APPROVED,
                      })}
                    >
                      {order.CONTENT_APPROVED
                        ? t(
                            "Thank you for your feedback We will continue with your order"
                          )
                        : t("View now")}
                    </p>
                  </div>
                </div>
              </div>
            }
          >
            <div className="px-[40px]">
              {!order.CONTENT_APPROVED && (
                <div className="text-14">
                  {t(
                    "You have received the link to the text from our team Through this link"
                  )}
                  {", "}
                  <span className="font-semibold">
                    {t("you can make your desired changes")}
                  </span>{" "}
                  {t(
                    "Once you are satisfied with the text confirm the approval so we can proceed with your order"
                  )}
                </div>
              )}

              <div className="relative mt-[8px] rounded-[8px] p-[16px] border border-[#EEF0F3] flex flex-col gap-[16px]">
                <Link
                  target="_blank"
                  href={order.CONTENT_LINK}
                  className="absolute top-[16px] right-[16px]"
                >
                  <ExportIcon2 className="w-[16px] h-[16px]" />
                </Link>

                <div className="text-14 font-semibold">
                  {t("To the Google Docs")}
                </div>

                <LinkWrapper className="flex items-center gap-[8px]">
                  <Link target="_blank" href={order.CONTENT_LINK}>
                    {truncate(order.CONTENT_LINK, 60)}
                  </Link>
                  <button
                    onClick={() => {
                      copy(order.CONTENT_LINK);
                      message.success(t("COPIED"));
                    }}
                  >
                    <CopyIcon strokeWidth="1" />
                  </button>
                </LinkWrapper>

                {!order.CONTENT_APPROVED && (
                  <Button
                    $color="#ECFDF3"
                    className="border border-[#AAEFC6] text-[#067647] font-semibold w-[170px] h-[44px]"
                    loading={submitting}
                    onClick={() => setSubmitting(true)}
                  >
                    {t("Approve content")}
                  </Button>
                )}
              </div>
            </div>
          </Collapse.Panel>
        </CustomCollapse>
      </div>
    </div>
  );
}
