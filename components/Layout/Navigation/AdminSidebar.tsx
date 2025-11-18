import { SignoutIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { useSidebarLinks } from "@/hooks/admin-sidebar";
import {
  AppstoreOutlined,
  CloudUploadOutlined,
  HistoryOutlined,
  SwitcherOutlined,
  UserSwitchOutlined,
} from "@ant-design/icons";
import {
  ChevronUpIcon,
  CloudArrowUpIcon,
  DocumentArrowUpIcon,
} from "@heroicons/react/24/outline";
import { Divider } from "antd";
import clsx from "clsx";
import useTranslation from "next-translate/useTranslation";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useCallback, useRef, useState } from "react";
import SidebarExtended from "./SidebarExtended";

// Reusable Sidebar Link
interface SidebarLinkProps {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
  collapsed: boolean;
  darkMode: boolean;
  onClick?: () => void;
  badge?: string;
  hidden?: boolean;
}
const SidebarLink: React.FC<SidebarLinkProps> = React.memo(
  ({
    href,
    icon: Icon,
    label,
    active,
    collapsed,
    darkMode,
    onClick,
    badge,
    hidden,
  }) => {
    const { t } = useTranslation("global");
    const linkContent = (
      <div
        className={clsx(
          "min-h-[40px] rounded-[6px] flex items-center px-[12px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80 overflow-hidden",
          {
            "bg-white": active && !darkMode,
            "bg-[#1E2844]": active && darkMode,
            hidden,
          }
        )}
      >
        <Icon
          // @ts-ignore
          style={{
            height: 22,
            width: 22,
            color: active ? "#E1FF00" : "#FFFFFFD9",
          }}
          className="transition-all duration-200"
        />

        <div
          className={clsx(
            "text-[14px] text-[#FFFFFFD9] font-medium transition-all duration-20 relative",
            {
              hidden: collapsed,
              "!text-[#E1FF00]": active,
            }
          )}
        >
          <span>{t(label)}</span>
        </div>
      </div>
    );
    return (
      <Link href={href} onClick={onClick}>
        {linkContent}
      </Link>
    );
  }
);

interface CollapseItem {
  href: string;
  label: string;
  active: boolean;
  icon: React.ComponentType<{ className?: string }>;
  hidden?: boolean;
}
interface SidebarCollapsePanelProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  items: CollapseItem[];
  collapsed: boolean;
  darkMode: boolean;
  isActive: (path: string) => boolean;
  t: (key: string) => string;
  onClick?: () => void;
  activePanel: string;
  setActivePanel: React.Dispatch<React.SetStateAction<string>>;
}
const SidebarCollapsePanel: React.FC<SidebarCollapsePanelProps> = React.memo(
  ({
    icon: Icon,
    label,
    items,
    collapsed,
    darkMode,
    t,
    onClick,
    activePanel,
    setActivePanel,
  }) => {
    const isOpen = !collapsed && activePanel === label;
    const handleHeaderClick = () => {
      if (collapsed) return;
      setActivePanel(isOpen ? "" : label);
    };

    if (!items?.length) {
      return <></>;
    }

    return (
      <div className="w-full">
        {/* Always render header/icon with fixed height */}
        <div
          className={clsx(
            "h-[40px] min-h-[40px] flex items-center justify-center rounded-[6px] cursor-pointer select-none hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80",
            { dark: darkMode }
          )}
          onClick={handleHeaderClick}
        >
          <div
            className={clsx(
              "flex admin-arrow-icon items-center gap-3 w-full px-[12px]",
              {
                "justify-center": collapsed,
              }
            )}
          >
            <Icon
              // @ts-ignore
              style={{
                height: 22,
                width: 22,
                color: "#FFFFFFD9",
              }}
              className="h-[22px] w-[22px] stroke-[1.5]  transition-common"
            />
            {!collapsed && (
              <span className="text-[14px] text-[#FFFFFFD9] font-medium transition-common relative whitespace-nowrap">
                {t(label)}
              </span>
            )}
            {/* Expand/collapse icon */}
            {!collapsed && (
              <ChevronUpIcon
                className={clsx("h-5 w-5 transition-all ml-auto", {
                  "rotate-0": isOpen,
                  "rotate-180": !isOpen,
                })}
              />
            )}
          </div>
        </div>
        {/* Only render panel content below header if expanded */}
        {isOpen && (
          <div className="flex flex-col gap-1 py-1">
            {items.map(
              ({ href, label: itemLabel, active, hidden, icon: ItemIcon }) => (
                <Link href={href} key={href} onClick={onClick}>
                  <div
                    className={clsx(
                      "min-h-[40px] rounded-[6px] flex items-center pl-[24px] px-[12px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80",
                      {
                        "bg-white": active && !darkMode,
                        "bg-[#1E2844]": active && darkMode,
                        hidden,
                      }
                    )}
                  >
                    {ItemIcon && (
                      <ItemIcon
                        // @ts-ignore
                        style={{
                          height: 20,
                          width: 20,
                          color: active ? "#E1FF00" : "#FFFFFFD9",
                        }}
                        className="h-[20px] w-[20px] transition-all duration-200"
                      />
                    )}
                    <span
                      className={clsx(
                        "text-[14px] text-[#FFFFFFD9] font-medium transition-common relative whitespace-nowrap",
                        {
                          "!text-[#E1FF00]": active,
                        }
                      )}
                    >
                      {t(itemLabel)}
                    </span>
                  </div>
                </Link>
              )
            )}
          </div>
        )}
      </div>
    );
  }
);

const Sidebar = () => {
  const darkMode = true;
  const { t } = useTranslation("global");
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(true);
  const [activePanel, setActivePanel] = useState<string>("Linkbuilding");
  const collapseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { setExtendedSidebar, internalUser } = useShared();

  const isActive = useCallback(
    (path: string) => router.pathname.startsWith(path),
    [router.pathname]
  );
  const { sidebarLinks, catalogItems, submissionItems, legacyItems } =
    useSidebarLinks(isActive, internalUser.PERMISSIONS);

  const handleMouseEnter = useCallback(() => {
    if (collapseTimeoutRef.current) clearTimeout(collapseTimeoutRef.current);
    setCollapsed(false);
  }, []);

  const handleMouseLeave = useCallback(() => {
    collapseTimeoutRef.current = setTimeout(() => setCollapsed(true), 20);
  }, []);

  const handleLinkClick = useCallback(() => {
    setCollapsed(true);
    setExtendedSidebar(false);
  }, [setExtendedSidebar]);

  return (
    <div className="dark">
      <div
        className={clsx(
          collapsed ? "w-[74px]" : "w-[256px] shadow-lg",
          "bg-[#0C111D] flex flex-col h-screen transition-all duration-200 fixed z-50 border-r border-outline-1 overflow-y-auto scrollbar-hidden"
        )}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className={clsx(
            "border-b border-outline-1 min-h-[74px] flex items-center overflow-hidden"
          )}
        >
          {/* Logo */}
          <Link href="/dashboard">
            <div
              className={clsx(
                "min-h-[40px] rounded-[6px] flex items-center gap-2"
              )}
            >
              <img
                src={
                  darkMode
                    ? "/assets/svg/Linkbroker-Icon-Yellow.svg"
                    : "/assets/svg/Linkbroker-Icon-Blue.svg"
                }
                alt=""
                className={clsx("h-[22px] w-[22px] stroke-[1.5] ml-[28px]")}
              />
              <img
                src={
                  darkMode
                    ? "/assets/svg/logo-text-dark.svg"
                    : "/assets/svg/logo-text-blue.svg"
                }
                alt=""
                className={clsx("h-[20px] ml-[3px]", { hidden: collapsed })}
              />
            </div>
          </Link>
        </div>
        <div className="flex flex-col flex-1 justify-between">
          <div className="grid gap-[4px] px-[16px] py-[8px] xxl:py-[24px] max-h-960:py-[12px] overflow-hidden">
            {sidebarLinks.map((link) => (
              <SidebarLink
                key={link.href}
                {...link}
                collapsed={collapsed}
                darkMode={darkMode}
                onClick={handleLinkClick}
              />
            ))}
            <span className="px-[4px]">
              <Divider className="my-[4px]" />
            </span>
            <SidebarCollapsePanel
              icon={AppstoreOutlined}
              label="Catalog"
              items={catalogItems}
              collapsed={collapsed}
              darkMode={darkMode}
              isActive={isActive}
              t={t}
              activePanel={activePanel}
              setActivePanel={setActivePanel}
            />
            <SidebarCollapsePanel
              icon={CloudUploadOutlined}
              label="Submissions"
              items={submissionItems}
              collapsed={collapsed}
              darkMode={darkMode}
              isActive={isActive}
              t={t}
              activePanel={activePanel}
              setActivePanel={setActivePanel}
            />

            <SidebarCollapsePanel
              icon={HistoryOutlined}
              label="Legacy Pages"
              items={legacyItems}
              collapsed={collapsed}
              darkMode={darkMode}
              isActive={isActive}
              t={t}
              activePanel={activePanel}
              setActivePanel={setActivePanel}
            />
          </div>
          <div className="grid gap-[4px] px-[16px] py-[8px] xxl:py-[24px] overflow-hidden ">
            <Link href={"/admin/switch-account"}>
              <div
                className={clsx(
                  "min-h-[40px] rounded-[6px] flex items-center px-[12px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80 overflow-hidden",
                  {
                    "bg-white": isActive("/admin/switch-account") && !darkMode,
                    "bg-[#1E2844]":
                      isActive("/admin/switch-account") && darkMode,
                  }
                )}
              >
                <UserSwitchOutlined
                  // @ts-ignore
                  style={{
                    height: 22,
                    width: 22,
                    color: isActive("/admin/switch-account")
                      ? "#E1FF00"
                      : "#FFFFFFD9",
                  }}
                  className="transition-all duration-200"
                />

                <div
                  className={clsx(
                    "text-[14px] text-[#FFFFFFD9] font-medium transition-all duration-20 relative",
                    {
                      hidden: collapsed,
                      "!text-[#E1FF00]": isActive("/admin/switch-account"),
                    }
                  )}
                >
                  <span>{t("Switch Account")}</span>
                </div>
              </div>
            </Link>
            <Link href={"/sign-out"}>
              <div
                className={clsx(
                  "min-h-[48px] mt-[8px] rounded-[6px] flex items-center px-[10px] gap-3 transition-all hover:bg-[#ffffff80] dark:hover:bg-[#1E2844] hover:bg-opacity-80"
                )}
              >
                <SignoutIcon
                  className={clsx(
                    "h-[20px] w-[20px] stroke-[1.5] stroke-[#FFFFFFD9] transition-common"
                  )}
                />
                <Link
                  href="/settings"
                  className={clsx(
                    "text-14 leading-20 text-[#515D6A] dark:text-[#8A8D95] transition-common relative",
                    {
                      hidden: collapsed,
                    }
                  )}
                >
                  <div className="font-semibold">
                    {internalUser.FNAME} {internalUser.LNAME}
                  </div>
                  <div className="font-medium">{internalUser.EMAIL}</div>
                </Link>
              </div>
            </Link>
          </div>
        </div>
      </div>
      <SidebarExtended collapsed={collapsed} />
    </div>
  );
};

export default Sidebar;
