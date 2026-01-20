"use client";

import { ModalProps } from "antd";
import LoomPlayer from "react-loom-player";
import { useTranslations } from "next-intl";
import Modal from "@/components/Customized/Modal";

interface PlayVideoModalProps extends ModalProps {
  videoUrl?: string;
}

export default function PlayVideoModal({
  videoUrl,
  ...props
}: PlayVideoModalProps) {
  const t = useTranslations("ResourceHub.video");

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
      <div className="relative w-full rounded-lg overflow-hidden">
        <LoomPlayer
          src={videoUrl}
          style={{
            width: "100%",
            height: "480px",
          }}
        />
      </div>
    </Modal>
  );
}
