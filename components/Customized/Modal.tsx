import { Modal as AntModal, ModalProps } from "antd";
import {useTranslations} from "next-intl";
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

  & .ant-modal-content {
    padding: 0 !important;
  }

  & .ant-modal-title {
    font-size: 20px;
    color: rgb(var(--color-content));
    font-weight: 600;
  }

  & .ant-modal-header {
    border-bottom: 1px solid #eef0f3;
    display: flex;
    flex-direction: row;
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
  const { t } = useTranslation("global");

  return (
    <CustomModal
      cancelText={t("Cancel")}
      closeIcon={
        <div className="h-[32px] w-[32px] min-w-[32px] rounded-[8px] bg-secondary flex items-center justify-center">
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
