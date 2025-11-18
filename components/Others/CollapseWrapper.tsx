import { generateUniqueCode } from "@/utils/functions";
import { Collapse } from "antd";
import React, { useEffect, useState } from "react";
import styled from "styled-components";

const CustomCollapse = styled(Collapse)`
  & .ant-collapse-header {
    display: none !important;
  }
  & .ant-collapse-content-box {
    padding: 0 !important;
  }
`;

export default function CollapseWrapper({
  show,
  children,
}: {
  show: boolean;
  children: React.ReactNode;
}) {
  const [key] = useState(generateUniqueCode());
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(show);
  }, [show]);

  return (
    <CustomCollapse ghost activeKey={open ? key : undefined}>
      <Collapse.Panel key={key} header={false}>
        {children}
      </Collapse.Panel>
    </CustomCollapse>
  );
}
