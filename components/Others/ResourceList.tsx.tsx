"use client";

import Image from "next/image";
import { Collapse, Tag } from "antd";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/Customized/Button";
import { IResource } from "@/components/Modals/Others/AddEditResourceModal";
import {
  TrashIcon,
  PencilSquareIcon,
  VideoCameraIcon,
} from "@heroicons/react/24/outline";

const { Panel } = Collapse;

const isImage = (url: string) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url);
const isPDF = (url: string) => /\.pdf$/i.test(url);
const getFileName = (url: string) =>
  decodeURIComponent(url.split("/").pop() || "file");

interface ResourceListProps {
  resources: IResource[];
  onEdit: (resource: IResource) => void;
  onDelete: (resource: IResource) => void;
  onPlayVideo: (resource: IResource) => void;
  editable?: boolean;
}

export default function ResourceList({
  resources,
  onEdit,
  onDelete,
  onPlayVideo,
  editable,
}: ResourceListProps) {
  const t = useTranslations("ResourceHub.list");
  const [activeKey, setActiveKey] = useState<string | null>(null);

  return (
    <Collapse
      accordion
      activeKey={activeKey ?? undefined}
      onChange={(key) =>
        setActiveKey(Array.isArray(key) ? (key[0] ?? null) : (key ?? null))
      }
      className="bg-white border-0"
    >
      {resources.map((resource, idx) => (
        <Panel
          key={idx}
          className="rounded-lg border mb-2"
          header={
            <div className="flex justify-between items-center w-full pr-4">
              <div className="flex flex-col gap-1">
                {/* Title */}
                <div className="font-medium">{resource.title}</div>

                {/* Badges */}
                <div className="flex gap-2 flex-wrap">
                  <Tag color="blue" className="capitalize">{resource.category}</Tag>
                  {resource.subcategory && (
                    <Tag color="default" className="capitalize">{resource.subcategory}</Tag>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                {resource.video_url && (
                  <Button
                    type="text"
                    icon={<VideoCameraIcon className="size-[20px]" />}
                    onClick={() => onPlayVideo(resource)}
                  />
                )}

                {editable && (
                  <>
                    <Button
                      type="text"
                      icon={<PencilSquareIcon className="size-[20px]" />}
                      onClick={() => onEdit(resource)}
                    />
                    <Button
                      type="text"
                      icon={<TrashIcon className="size-[20px]" />}
                      onClick={() => onDelete(resource)}
                    />
                  </>
                )}
              </div>
            </div>
          }
        >
          {/* Content */}
          <div
            className="text-sm text-gray-700"
            dangerouslySetInnerHTML={{ __html: resource.content }}
          />

          {/* Attachments */}
          {resource.attachments?.length ? (
            <div className="mt-4 flex flex-col gap-2">
              <div className="text-xs font-semibold text-gray-500">
                {t("attachments")}
              </div>

              <div className="flex flex-wrap gap-4">
                {resource.attachments.map((url, idx) => (
                  <div key={idx} className="flex flex-col gap-1 max-w-xs">
                    {/* Image preview */}
                    {isImage(url) && (
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        <Image
                          width={96}
                          height={96}
                          src={url}
                          alt={getFileName(url)}
                          className="w-24 h-24 object-cover rounded border hover:opacity-80"
                        />
                      </a>
                    )}

                    {/* PDF preview */}
                    {isPDF(url) && (
                      <div className="border rounded overflow-hidden">
                        <iframe
                          src={url}
                          className="w-full h-48"
                          title={getFileName(url)}
                        />
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-xs text-blue-600 underline px-2 py-1"
                        >
                          Open PDF in new tab
                        </a>
                      </div>
                    )}

                    {/* Other files */}
                    {!isImage(url) && !isPDF(url) && (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 underline"
                      >
                        {getFileName(url)}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </Panel>
      ))}
    </Collapse>
  );
}
