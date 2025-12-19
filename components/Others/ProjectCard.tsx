import { InfoCircleIcon } from "@/components/Icons";
import { ICustomerProject } from "@/types/project";
import Axios from "@/utils/axios";
import { message } from "antd";
import { Spin } from "antd";
import { Link } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";
import axios from "axios";

// @ts-ignore
const ProjectCardWrapper = styled(Link)`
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
    box-shadow:
      rgba(0, 0, 0, 0) 0px 0px 0px 0px,
      rgba(0, 0, 0, 0) 0px 0px 0px 0px,
      rgba(0, 0, 0, 0.1) 0px 10px 15px -3px,
      rgba(0, 0, 0, 0.1) 0px 4px 6px -4px;
  }
`;

interface ProjectCardProps {
  project: ICustomerProject;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const [previewLink, setPreviewLink] = useState("");
  const [generatingPreview, setGeneratingPreview] = useState(false);

  const generatePreview = async () => {
    let res = await Axios.post("/api/projects/generate-thumbnail", {
      DOMAIN: project.PROJECT,
    });

    if (!!res.data.error) {
      console.log(res.data.error);
      return message.error("Something went wrong!");
    }

    setPreviewLink(res.data?.data?.[0]?.THUMBNAIL);
    setGeneratingPreview(false);
  };

  useEffect(() => {
    if (generatingPreview) {
      generatePreview();
    }
  }, [generatingPreview]);

  useEffect(() => {
    const checkAndSetPreview = async () => {
      if (project?.THUMBNAIL?.length) {
        try {
          await axios.head(project.THUMBNAIL);
          setPreviewLink(project.THUMBNAIL);
        } catch (err: any) {
          setGeneratingPreview(true);
        }
      } else if (!project?.THUMBNAIL_FETCHED) {
        setGeneratingPreview(true);
      }
    };

    checkAndSetPreview();
  }, [project]);

  if (!project?.PROJECT) {
    return <></>;
  }

  return (
    <ProjectCardWrapper
      href={`/projects/${project.PROJECT}`}
      className="group p-4 h-full rounded-[8px] border border-[#EEF0F3]"
    >
      {previewLink?.length ? (
        <img
          src={previewLink}
          alt=""
          className="object-cover object-left rounded-[8px]"
        />
      ) : (
        <div className="pb-[56.25%] w-full bg-white flex items-baseline justify-center relative ">
          {generatingPreview ? (
            <div className="text-14 absolute-center whitespace-nowrap flex items-end gap-3">
              <span>Generating preview...</span>
              <Spin size="small" className="mb-0.5" />
            </div>
          ) : (
            <div className="text-14 text-foreground absolute-center whitespace-nowrap flex items-end gap-3 group-hover:text-primary">
              <span>No preview available</span>
              <InfoCircleIcon className="mb-[2px]" />
            </div>
          )}
        </div>
      )}
      <div className="mt-3">
        <div className="text-18 leading-22 font-semibold text-content">
          {project.PROJECT}
        </div>

        <div className="mt-2 flex gap-2 text-12 text-content">
          <span className="whitespace-nowrap">
            <span className="font-semibold">{project.ORDERS_COUNT}</span> Order
          </span>
        </div>
      </div>
    </ProjectCardWrapper>
  );
}
