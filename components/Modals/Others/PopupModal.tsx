import { Divider, Modal, ModalProps } from "antd";
import { cn } from "@/utils/cn";
import styled from "styled-components";

interface PopupModalProps extends ModalProps {
  header: any;
  footer?: any;
  children: any;
  noDivider?: boolean;
  className?: string;
  centered?: boolean;
  closable?: boolean;
  onClose?: () => void;
}

const CustomModal = styled(Modal)`
  & .ant-modal-content {
    padding-left: 0;
    padding-right: 0;
  }
`;

export default function PopupModal({
  open,
  onCancel,
  onClose,
  header,
  footer,
  children,
  noDivider,
  className,
  closable = true,
  centered = true,
  ...rest
}: PopupModalProps) {
  return (
    <CustomModal
      width={500}
      centered={centered}
      open={open}
      closable={closable}
      className={cn(
        "shadow-[0_20px_24px_-4px_rgba(16,24,40,0.08),0_8px_8px_-4px_rgba(16,24,40,0.03)] bg-background rounded-lg",
        className
      )}
      styles={{ body: { padding: 0 } }}
      style={{ padding: 0 }}
      title={<div className="px-6">{header}</div>}
      footer={footer ? <div className="px-6">{footer}</div> : false}
      onCancel={onCancel ?? onClose}
      {...rest}
    >
      {!noDivider && <Divider />}
      <div className="px-6">{children}</div>
      {footer && !noDivider && <Divider />}
    </CustomModal>
  );
}
