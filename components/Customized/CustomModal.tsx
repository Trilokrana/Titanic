import { ConfigProvider, Modal, ModalProps } from "antd";
import React from "react";
import { Inter } from "next/font/google";
import styled from "styled-components";
import { XIcon } from "../Icons";
import { useTranslations } from "next-intl";

const inter = Inter({ subsets: ["latin"] });

const AntModal = styled(Modal)`
  .ant-modal-footer {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 12px;

    button {
      flex: 1;
      height: 44px;
      font-size: 16px;
      font-weight: 600;
      border-radius: 8px;
      margin-inline-start: none !important;
    }
  }

  .ant-modal-content {
    padding: 24px !important;
  }

  .ant-modal-close {
    right: 16px;
    top: 16px;
    height: 44px;
    width: 44px;

    .ant-modal-close-x {
      padding: 8px;
    }
  }
`;

export default function CustomModal(props: ModalProps) {
  const t = useTranslations("Dashboard");

  return (
    <ConfigProvider
      theme={{
        token: {
          fontFamily: inter.style.fontFamily,
          colorPrimary: "#369F17",
        },
        components: {
          Modal: {
            borderRadiusLG: 12,
            colorIcon: "#98A2B3",
          },
        },
      }}
    >
      <AntModal
        {...props}
        closeIcon={
          <svg
            width={24}
            height={25}
            viewBox="0 0 24 25"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M18 6.5L6 18.5M6 6.5L18 18.5"
              stroke="#98A2B3"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        }
        cancelButtonProps={{
          className: "border-[#D0D5DD]",
          ...props?.cancelButtonProps,
        }}
        cancelText={t("Cancel")}
        okButtonProps={{
          className: "bg-[#369F17] border-none",
          ...props?.okButtonProps,
        }}
      />
    </ConfigProvider>
  );
}
