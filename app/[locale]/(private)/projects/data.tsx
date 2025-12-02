"use client";
import { EmptyIllustration } from "@/components/Customized/Illustrations";
import Pagination from "@/components/Customized/Pagination";
import SearchInput from "@/components/Customized/SearchInput";
import CreateProjectModal from "@/components/Modals/Projects/CreateProjectModal";
import BasicMeta from "@/components/Others/BasicMeta";
import ProjectCard from "@/components/Others/ProjectCard";
import Show from "@/components/Others/Show";
import ProjectsTable from "@/components/Tables/ProjectsTable";
import { ICustomerProject } from "@/types/project";
import Axios from "@/utils/axios";
import { getPageCount } from "@/utils/functions";
import { ListBulletIcon, Square2StackIcon } from "@heroicons/react/24/outline";
import { Button } from "antd";
import clsx from "clsx";
import { Tabs, Spin } from "antd";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import styled from "styled-components";

const CustomTabs = styled(Tabs)`
  width: 100%;

  & .ant-tabs-tab {
    font-size: 16px !important;
    font-weight: 500;
    color: #344054;
  }

  & .ant-tabs-ink-bar {
    background-color: #3466ca !important;
  }
`;

export default function projectspage() {
  const t = useTranslations("Projects");

  const [view, setView] = useState<"Board" | "List">(() => {
    if (typeof window !== "undefined") {
      return (
        (localStorage.getItem("project_view") as "Board" | "List") || "Board"
      );
    }
    return "Board";
  });

  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([] as ICustomerProject[]);
  const [activeTab, setActiveTab] = useState("1");
  const [searchVal, setSearchVal] = useState("");
  const [debouncedSearchVal, setDebouncedSearchVal] = useState(searchVal);

  // pagination
  const [pageSize] = useState(12);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await Axios.post("/api/v2/projects/get-projects", {
        archived: activeTab === "2",
        page,
        pageSize,
        search: debouncedSearchVal,
      });

      setProjects(res.data.data);
      setPageCount(getPageCount(res.data.count, pageSize));
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchVal(e.target.value);
  };

  const handleTabChange = (key: string) => {
    setActiveTab(key);
    setPage(1);
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchVal(searchVal);
      setPage(1);
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [searchVal]);

  useEffect(() => {
    fetchProjects();
  }, [page, debouncedSearchVal, activeTab]);

  return (
    <div>
      <BasicMeta title={t("Projects")} url="/projects" />

      <CreateProjectModal
        open={showCreateProjectModal}
        onCancel={() => setShowCreateProjectModal(false)}
        onCreate={() => setLoading(true)}
      />

      <div className="bg-white rounded-lg w-full">
        <CustomTabs
          activeKey={activeTab}
          onChange={handleTabChange}
          tabBarStyle={{ padding: "0 32px", height: 70 }}
          tabBarExtraContent={
            <div className="flex items-center gap-3">
              <SearchInput
                value={searchVal}
                onChange={handleSearchChange}
                className="h-[40px]"
              />
              <Button
                className={clsx(
                  "!h-[40px]",
                  view === "Board" ? "border-primary text-primary" : "",
                )}
                icon={<Square2StackIcon className="w-5" />}
                onClick={() => {
                  setView("Board");
                  localStorage.setItem("project_view", "Board");
                }}
              >
                Board
              </Button>
              <Button
                className={clsx(
                  "!h-[40px]",
                  view === "List" ? "border-primary text-primary" : "",
                )}
                icon={<ListBulletIcon className="w-5" />}
                onClick={() => {
                  setView("List");
                  localStorage.setItem("project_view", "List");
                }}
              >
                List
              </Button>
              <Button
                onClick={() => setShowCreateProjectModal(true)}
                className="!h-[40px] px-[20px] rounded-md !bg-primary !text-white text-14 font-medium hover:opacity-70"
              >
                {t("New Project")}
              </Button>
            </div>
          }
        >
          <Tabs.TabPane key="1" tab={t("Active")}>
            <Show IF={loading}>
              <div className="h-[calc(100vh-260px)] flex justify-center items-center">
                <Spin />
              </div>
            </Show>
            <Show IF={!loading}>
              {projects.length ? (
                <>
                  <Show IF={view === "Board"}>
                    <div className="py-5 px-6 grid grid-cols-3 gap-5">
                      {projects.map((project, index) => (
                        <ProjectCard key={index} project={project} />
                      ))}
                    </div>
                  </Show>
                  <Show IF={view === "List"}>
                    <ProjectsTable projects={projects} />
                  </Show>
                  {/* Pagination starts */}
                  <div className="px-6 pt-6 pb-2 flex justify-end items-center">
                    <div className="flex justify-end items-center">
                      <Pagination
                        activePage={page}
                        maxPages={pageCount}
                        onPageChange={setPage}
                      />
                    </div>
                  </div>
                  {/* Pagination ends*/}
                </>
              ) : (
                <div className="h-[calc(100vh-260px)] flex flex-col items-center justify-center">
                  <EmptyIllustration />

                  <div className="text-primary text-20 font-semibold mt-5">
                    {t("You have not created any projects yet")}
                  </div>
                  <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center mb-8">
                    {t(
                      "As soon as you book a backlink for a domain for the first time",
                    )}
                  </div>

                  <button
                    onClick={() => setShowCreateProjectModal(true)}
                    className="mt-8 w-[175px] !h-[40px] bg-[#4BC34B] !text-white font-semibold rounded-md cursor-pointer"
                  >
                    {t("Create project!")}
                  </button>
                </div>
              )}
            </Show>
          </Tabs.TabPane>
          <Tabs.TabPane key="2" tab={t("Archived")}>
            <Show IF={loading}>
              <div className="h-[calc(100vh-260px)] flex justify-center items-center">
                <Spin />
              </div>
            </Show>
            <Show IF={!loading}>
              {projects.length ? (
                <>
                  <Show IF={view === "Board"}>
                    <div className="py-5 px-6 grid grid-cols-3 gap-5">
                      {projects.map((project, index) => (
                        <ProjectCard key={index} project={project} />
                      ))}
                    </div>
                  </Show>
                  <Show IF={view === "List"}>
                    <ProjectsTable projects={projects} />
                  </Show>
                  {/* Pagination starts */}
                  <div className="px-6 pt-6 pb-2 flex justify-end items-center">
                    <div className="flex justify-end items-center">
                      <Pagination
                        activePage={page}
                        maxPages={pageCount}
                        onPageChange={setPage}
                      />
                    </div>
                  </div>
                  {/* Pagination ends*/}
                </>
              ) : (
                <div className="h-[calc(100vh-260px)] flex flex-col items-center justify-center">
                  <EmptyIllustration />

                  <div className="text-primary text-20 font-semibold mt-5">
                    {t("You have not archived any projects yet")}
                  </div>
                  <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center mb-8">
                    {t("As soon as you archive a project")}
                  </div>

                  <button
                    onClick={() => setShowCreateProjectModal(true)}
                    className="mt-8 w-[175px] h-[40px] bg-[#4BC34B] text-white font-semibold rounded-md"
                  >
                    {t("Create project!")}
                  </button>
                </div>
              )}
            </Show>
          </Tabs.TabPane>
        </CustomTabs>
      </div>
    </div>
  );
}
