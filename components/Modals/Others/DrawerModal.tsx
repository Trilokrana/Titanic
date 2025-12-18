import { Drawer, DrawerProps } from "antd";

interface DrawerModalProps extends Omit<DrawerProps, "open"> {
  show?: boolean;
  open?: boolean;
}

export default function DrawerModal({
  show,
  open,
  ...props
}: DrawerModalProps) {
  return (
    <Drawer
      width={695}
      closable={false}
      title={false}
      styles={{ body: { padding: "24px 35px", background: "#F0F4F8" } }}
      open={open !== undefined ? open : show}
      {...props}
    />
  );
}
