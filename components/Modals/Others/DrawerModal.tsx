import { Drawer, DrawerProps } from "antd";

interface DrawerModal extends DrawerProps {}

export default function DrawerModal({ ...props }) {
  return (
    <Drawer
      width={695}
      closable={false}
      title={false}
     styles={{ body: { padding: "24px 35px", background: "#F0F4F8" } }}
      {...props}
    />
  );
}
