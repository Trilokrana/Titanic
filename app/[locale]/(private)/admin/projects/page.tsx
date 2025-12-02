"use client";

import AdminPageLayout from "@/components/Layout/MainLayouts/AdminPageLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { ICustomerProject } from "@/types/project";
import Axios from "@/utils/axios";
import { Spinner } from "flowbite-react";
import { Link } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";

const ProjectCard = styled(Link)`
  cursor: pointer;
  transform: scale(1) translateY(0px);
  transition: all 0.2s;

  & img {
    transform: scale(1) translateY(0px);
    transition: all 0.2s;
  }
  &:hover {
    transform: scale(0.95) translateY(10px);
  }
  &:hover img {
    transform: scale(1.16) translateY(-10px);
    box-shadow: rgba(0, 0, 0, 0) 0px 0px 0px 0px,
      rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0.1) 0px 10px 15px -3px,
      rgba(0, 0, 0, 0.1) 0px 4px 6px -4px;
  }
`;

export default function AdminProjectsPage() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<ICustomerProject[]>([]);

  const fetchProjects = async () => {
    const data = await Axios.post("/api/admin/get-projects").then(
      (res) => res.data,
    );

    setProjects(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    if (loading) {
      fetchProjects();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  return (
    <AdminPageLayout>
      <BasicMeta title="Projects" />

      <div className="text-content text-22 xl:text-24 font-medium leading-[38px]">
        Projects
      </div>

      <div className="mt-5 pb-5 border border-[#DEE8F4] bg-white rounded-lg">
        {loading ? (
          <div className="h-[calc(100vh-200px)] flex justify-center items-center">
            <Spinner />
          </div>
        ) : (
          <div>
            <div className="py-5 px-6 grid grid-cols-3 gap-5">
              {projects?.map((project) => (
                <ProjectCard
                  key={project.DOMAIN}
                  // @ts-ignore
                  href={`/projects/${project.DOMAIN}`}
                  className="p-4 h-fit rounded-md bg-secondary"
                >
                  <img
                    src={project.THUMBNAIL}
                    alt=""
                    className="object-cover object-left rounded-lg"
                  />

                  <div className="mt-3">
                    <div className="text-18 leading-22 font-semibold text-content">
                      {/* @ts-ignore */}
                      {project.DOMAIN}
                    </div>

                    <div className="mt-2 flex gap-2 text-12 text-content">
                      <span className="whitespace-nowrap">
                        <span className="font-semibold">
                          {project.ORDERS_COUNT}
                        </span>{" "}
                        Order
                      </span>
                    </div>
                  </div>
                </ProjectCard>
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminPageLayout>
  );
}


