"use client";

import { Collapse } from "antd";
import React, { useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/Customized/Button";
import { IFAQ } from "@/components/Modals/Others/AddEditFAQModal";
import {
  TrashIcon,
  PencilSquareIcon,
  VideoCameraIcon,
} from "@heroicons/react/24/outline";

const { Panel } = Collapse;

interface FAQsListProps {
  faqs: IFAQ[];
  onEdit: (faq: IFAQ) => void;
  onDelete: (faq: IFAQ) => void;
  onPlayVideo: (faq: IFAQ) => void;
}

export default function FAQsList({
  faqs,
  onEdit,
  onDelete,
  onPlayVideo,
}: FAQsListProps) {
  const t = useTranslations("faq.list");
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const handleChange = (key: string | string[]) => {
    if (Array.isArray(key)) {
      setActiveKey(key[0] ?? null);
    } else {
      setActiveKey(key ?? null);
    }
  };

  return (
    <Collapse
      accordion
      activeKey={activeKey ?? undefined}
      onChange={handleChange}
      className="space-y-3 bg-white! border-0 mb-2"
    >
      {faqs.map((faq) => (
        <Panel
          key={String(faq.ID)}
          className="rounded-lg border"
          header={
            <div className="flex justify-between items-center w-full pr-4">
              <div>
                <div className="font-medium">{faq.TITLE}</div>
                <div className="text-xs text-gray-500">
                  {t("category")}: {faq.CATEGORY}
                </div>
              </div>

              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                {faq.VIDEO_URL && (
                  <Button
                    type="text"
                    icon={<VideoCameraIcon className="size-[20px]" />}
                    onClick={() => onPlayVideo(faq)}
                  />
                )}
                <Button
                  type="text"
                  icon={<PencilSquareIcon className="size-[20px]" />}
                  onClick={() => onEdit(faq)}
                />
                <Button
                  type="text"
                  icon={<TrashIcon className="size-[20px]" />}
                  onClick={() => onDelete(faq)}
                />
              </div>
            </div>
          }
        >
          <div
            className="text-sm text-gray-700"
            dangerouslySetInnerHTML={{ __html: faq.CONTENT }}
          />
        </Panel>
      ))}
    </Collapse>
  );
}
