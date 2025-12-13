"use client";
import React from "react";
import styled from "styled-components";
import AdminSidebar from "../Navigation/AdminSidebar";

const NewPageLayoutWrapper = styled.div`
  display: flex;
  align-items: center;
  height: 100vh;
  overflow: hidden;
  width: 100vw;

  & .admin-arrow-icon svg {
    stroke: #ffffff85 !important;
  }
`;

const NewPageLayoutBox = styled.div`
  width: 100%;
  padding: 1px 40px 25px 114px;
  display: flex;
  justify-content: center;
  transition: all 0.5s ease-in-out;
  /* min-height: 100vh; */

  -ms-overflow-style: none; /* IE and Edge */
  scrollbar-width: none; /* Firefox */
  &::-webkit-scrollbar {
    display: none;
  }
`;
interface NewPageLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  hideMenu?: boolean;
}

export default function AdminPageLayout({
  hideMenu,
  ...props
}: NewPageLayoutProps) {
  return (
    <NewPageLayoutWrapper>
      <div className="flex w-full">
        <AdminSidebar />
        <NewPageLayoutBox
          {...props}
          className="w-[calc(100vw-74px)] flex-1 h-screen overflow-y-auto overflow-x-hidden"
        >
          <div className="w-full relative">
            <div className="py-[25px] w-full min-h-[calc(100vh-100px)]">
              {props.children}
            </div>
          </div>
        </NewPageLayoutBox>
      </div>
    </NewPageLayoutWrapper>
  );
}
