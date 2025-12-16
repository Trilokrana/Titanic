import { Modal as AntModal, ModalProps } from "antd";
import { useTranslations } from "next-intl";
import styled from "styled-components";

const CustomModal = styled(AntModal)`
  & .ant-modal-close {
    top: 26px;
    right: 30px;
    &:hover {
      opacity: 0.8;
      path {
        stroke: #c34b4b;
      }
    }
  }

  //
  & .ant-modal-content {
    padding: 0 !important;
    background-color: #ffffff !important; /* Ensures the main container is white */
    border-radius: 12px; /* Matches your design screenshot */
  }

  /* Explicitly set body to white to override any global grey themes */
  & .ant-modal-body {
    background-color: #ffffff !important;
  }
  /* --- FIX END --- */

  & .ant-modal-title {
    font-size: 20px;
    color: rgb(var(--color-content));
    font-weight: 600;
  }

  & .ant-modal-header {
    border-bottom: 1px solid #eef0f3;
    display: flex;
    flex-direction: row;
    background-color: #ffffff !important; /* Ensure header is white */
    border-radius: 12px 12px 0 0; /* Keep rounded corners on top */
  }

  & .ant-modal-header,
  & .ant-modal-footer,
  & .ant-modal-body {
    padding: 30px;
  }

  & .ant-modal-footer {
    padding: ${(props) => (props.footer === false ? "0px !important" : "30px")};
    display: flex;
    gap: 28px;
    background-color: #ffffff !important; /* Ensure footer is white */
    border-radius: 0 0 12px 12px; /* Keep rounded corners on bottom */
    border-top: ${(props) =>
      props.footer === false ? "none" : "1px solid #eef0f3"};

    button {
      flex: 1;
      height: 40px;
      font-weight: 600;
      font-size: 14px;
      margin: 0px !important;
    }
  }
`;

export default function Modal(props: ModalProps) {
  const t = useTranslations("billing");

  return (
    <CustomModal
      cancelText={t("Cancel")}
      closeIcon={
        <div className="bg-secondary flex h-[32px] w-[32px] min-w-[32px] items-center justify-center rounded-[8px]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={14}
            height={14}
            viewBox="0 0 14 14"
            fill="none"
          >
            <path
              d="M10.5 3.5L3.5 10.5M3.5 3.5L10.5 10.5"
              stroke="#354252"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      }
      {...props}
    />
  );
}
