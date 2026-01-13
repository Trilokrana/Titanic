"use client";

import Modal from "@/components/Customized/Modal";
import { ModalProps } from "antd";
import { useTranslations } from "next-intl";

interface PlayFAQVideoModalProps extends ModalProps {
  videoUrl?: string;
}

export default function PlayFAQVideoModal({
  videoUrl,
  ...props
}: PlayFAQVideoModalProps) {
  const t = useTranslations("faq.video");

  if (!videoUrl) return null;

  return (
    <Modal
      {...props}
      centered
      width={800}
      footer={false}
      title={t("title")}
      maskClosable
    >
      <div className="relative w-full aspect-video rounded-lg overflow-hidden">
        <iframe
          src={videoUrl}
          title="FAQ Video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute top-0 left-0 w-full h-full border-0"
        />
      </div>
    </Modal>
  );
}
