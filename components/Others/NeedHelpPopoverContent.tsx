import { List, Typography } from "antd";
import {
  MessageOutlined,
  CalendarOutlined,
  QuestionCircleOutlined,
} from "@ant-design/icons";
import { useLocale, useTranslations }  from "next-intl";

const NeedHelpPopoverContent = () => {
  const  t = useTranslations("global");
  const lang = useLocale();
  const data = [
    {
      id: "launch-chat",
      title: "Live Chat",
      description: "Chat with our support team",
      icon: <MessageOutlined style={{ fontSize: 20, color: "#3D50EA" }} />,
      href: "#",
    },
    {
      id: "book-consultation",
      title: "Book Consultation",
      description: "Schedule a call with an expert",
      icon: <CalendarOutlined style={{ fontSize: 20, color: "#3D50EA" }} />,
      href:
        lang === "de"
          ? "https://calendly.com/d/cpnv-wzq-ztc/personliches-beratungsgesprach"
          : "https://calendly.com/d/cqkv-txq-9p9/personal-consultation",
    },
    {
      id: "faq",
      title: "FAQ Page",
      description: "Browse frequently asked questions",
      icon: (
        <QuestionCircleOutlined style={{ fontSize: 20, color: "#3D50EA" }} />
      ),
      href: "/support",
    },
  ];

  return (
    <div className="w-[320px] p-2">
      <Typography.Title level={5} style={{ marginBottom: 16 }}>
        {t("How can we help?")}
      </Typography.Title>
      <List
        itemLayout="horizontal"
        dataSource={data}
        renderItem={(item) => (
          <List.Item style={{ paddingLeft: 0 }}>
            <List.Item.Meta
              avatar={
                <div className="bg-indigo-100 rounded-full p-2 flex items-center justify-center w-10 h-10">
                  {item.icon}
                </div>
              }
              title={
                <a
                  href={item.href}
                  id={item.id}
                  className="flex flex-col gap-[4px] items-start group"
                >
                  <span className="font-medium text-sm text-gray-900 group-hover:text-[#3D50EA]">
                    {t(item.title)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {t(item.description)}
                  </span>
                </a>
              }
            />
          </List.Item>
        )}
      />
    </div>
  );
};

export default NeedHelpPopoverContent;
