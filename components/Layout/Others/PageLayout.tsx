import React from "react";
import { ToastContainer } from "react-toastify";
import styled from "styled-components";

const PageLayoutWrapper = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  background: #f2f4f7;
`;

const PageLayoutBox = styled.div`
  /* min-height: 100vh; */
`;

interface PageLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  hideMenu?: boolean;
}

export default function PageLayout({ hideMenu, ...props }: PageLayoutProps) {
  return (
    <PageLayoutWrapper>
      <ToastContainer />
      <PageLayoutBox
        {...props}
        className="w-[95vw] min-h-[calc(100vh-65px)] max-w-[1380px]"
      >
        {props.children}
      </PageLayoutBox>
    </PageLayoutWrapper>
  );
}
