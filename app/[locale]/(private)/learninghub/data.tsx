"use client";
import Button from "@/components/Customized/Button";
import BasicMeta from "@/components/Others/BasicMeta";
import { ILearningContent } from "@/types/learninghub";
import Axios from "@/utils/axios";
import config from "@/utils/config";
import { Segmented, Modal, Empty } from "antd";
import clsx from "clsx";
import { Spin } from "antd";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import React, { useEffect, useState } from "react";
import styled from "styled-components";

const StyledSegmented = styled(Segmented)`
  background-color: #ffffff;
  padding: 8px;
  gap: 8px;

  .ant-segmented-group {
    gap: 8px;
  }
  .ant-segmented-item {
    height: 40px;
  }
  .ant-segmented-item:hover {
    height: 40px;
  }
  .ant-segmented-item-selected {
    background-color: #f5f8fa;
    box-shadow: none;

    .ant-segmented-item-label {
      color: #344054;
      font-weight: 600;
    }
  }
  .ant-segmented-item-label {
    line-height: 40px;
  }
`;

export default function LearningHub() {
  const t = useTranslations("LearningHub");
  const lang = useLocale();
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentVideoSrc, setCurrentVideoSrc] = useState("");
  const [contents, setContents] = useState<ILearningContent[]>([]);

  const tabOptions = [
    { label: t("All Videos"), value: "All" },
    { label: t("Platform"), value: "Platform" },
    { label: t("Link Building"), value: "Link building" },
    { label: t("Guides"), value: "Guide" },
  ];

  const fetchData = async (category: string) => {
    try {
      setLoading(true);
      const res = await Axios.post(`/api/learninghub/get-contents`, {
        category,
      });
      setContents(res.data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleThumbnailClick = async (item: any) => {
    setCurrentVideoSrc(item.VIDEO_URL);
    Axios.post(`/api/learninghub/increase-content-views`, {
      ...item,
    });
  };

  useEffect(() => {
    fetchData("All");
  }, []);

  useEffect(() => {
    if (currentVideoSrc) {
      setIsModalOpen(true);
    } else {
      setIsModalOpen(false);
    }
  }, [currentVideoSrc]);

  return (
    <>
      <BasicMeta title="Learninghub" />
      <div className="">
        <StyledSegmented
          options={tabOptions}
          onChange={(value) => {
            // @ts-ignore
            fetchData(value);
          }}
          className="!w-full"
        />
      </div>
      <div className="grid grid-cols-3 gap-[32px] mt-[32px]">
        <div className="col-span-2">
          {loading ? (
            <div className="flex h-[200px] justify-center items-center">
              <Spin />
            </div>
          ) : !contents.length ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          ) : (
            <div className="grid grid-cols-2 gap-[32px]">
              {contents.map((item, i) => (
                <Image
                  key={i}
                  height={300}
                  width={500}
                  className="w-full hover:scale-[1.05] transition-all duration-500 ease-in cursor-pointer rounded-lg"
                  alt=""
                  src={`${config.supabaseUrl}/storage/v1/object/public/learninghub/thumbnails/${item.THUMBNAIL_URL}`}
                  onClick={() => handleThumbnailClick(item)}
                />
              ))}
            </div>
          )}
        </div>
        <div>
          {/* Julian Banner */}
          <div className="bg-white rounded-md">
            <div className="p-[32px]">
              <div className="text-ceontent text-[20px] leading-[28px] font-semibold">
                {t("Bring your site to success!")}
              </div>
              <div className="text-[#1A2742] mt-[10px] text-[14px] leading-[24px]">
                {t(
                  "In our Learning Hub you will learn everything you need to know about SEO & link building",
                )}
              </div>
              <div className="text-[#1A2742] mt-[10px] text-[14px] leading-[24px]">
                <p className="font-bold">{t("Platform Basics")}</p>
                <p>
                  {t("Learn how to work with our platform and build backlinks")}
                </p>
              </div>
              <div className="text-[#1A2742] mt-[10px] text-[14px] leading-[24px]">
                <p className="font-bold">{t("Link Building Basics")}</p>
                <p>
                  {t(
                    "Learn how to successfully build backlinks and sustainably increase your traffic",
                  )}
                </p>
              </div>
              <div className="text-[#1A2742] mt-[10px] text-[14px] leading-[24px]">
                <p className="font-bold">{t("Link Building Guides")}</p>
                <p>
                  {t(
                    "In our guides we cover specific link building cases and show you exactly how we would proceed",
                  )}
                </p>
              </div>
              <div className="text-[#1A2742] mt-[10px] text-[14px] leading-[24px]">
                <p>
                  {t(
                    "Do you have any open questions? Our support team is happy to help you!",
                  )}
                </p>
              </div>
              <div className="mt-[20px]">
                <Button
                  id="launch-chat"
                  type="primary"
                  className="rounded-[6px] h-[42px] w-[160px] font-semibold"
                >
                  {t("Open Live Chat!")}
                </Button>
              </div>
            </div>

            <div className="mt-[10px] rounded-b-md">
              <img
                src="/assets/png/Julian-2.png"
                alt="julian-linkbroker"
                className="object-contain rounded-b-md"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal
        open={isModalOpen}
        footer={null}
        width={800}
        centered
        onCancel={() => setCurrentVideoSrc("")}
      >
        <div className="w-full mx-auto pt-[28px]">
          <div className="aspect-video">
            {currentVideoSrc && (
              <iframe
                className="w-full h-full"
                src={currentVideoSrc}
                allowFullScreen
              ></iframe>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
