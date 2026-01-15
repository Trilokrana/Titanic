"use client";

import { SearchOutlined, CaretDownOutlined } from "@ant-design/icons";
import Image from "next/image";
import { ArrowRightIcon } from "@/components/Icons";
import { Tooltip, Input, Dropdown } from "antd";
import Button from "@/components/Customized/Button";
import {
  ArrowUpRightSvg,
  InProgressIcon,
  WarningIcon,
  ErrorIcon,
} from "./icons";

//  Active booking
const ACTIVE_BOOKING = {
  initial: "a",
  name: "dewik.de",
  orderId: "XYZ143G",
  date: "01.12.2023",
  tag: "In Bearbeitung",
  progress: [1, 1, 1, 1, 0, 0, 0],
  steps: {
    last: "Customize Order",
    current: "Content Creations",
    next: "Inquiry with Publisher",
  },
  // Tooltip text for each progress segment
  progressTooltips: [
    "Briefing",
    "Requirements",
    "Customize Order",
    "Content Creations",
    "Inquiry with Publisher",
    "Publisher Confirmation",
    "Delivery",
  ] as const,
};

/*Other bookings shown below the active booking */
const OTHER_BOOKINGS = [
  {
    name: "google.com",
    status: "Aktion erforderlich",
    orderId: "XYZ143G",
    date: "01.12.2023",
    imageUrl:
      "https://t3.ftcdn.net/jpg/03/88/07/84/240_F_388078454_mKtbdXYF9cyQovCCTsjqI0gbfu7gCcSp.jpg",
  },
  {
    name: "youtube.com",
    status: "Buchung abgelehnt!",
    orderId: "XYZ143G",
    date: "01.12.2023",
    imageUrl:
      "https://t4.ftcdn.net/jpg/03/04/06/01/360_F_304060171_OUUSKIITlOLRgnDI1EFO8eSZqOHab6Iq.jpg",
  },
  {
    name: "youtube.com",
    status: "Buchung abgelehnt!",
    orderId: "XYZ143G",
    date: "01.12.2023",
    imageUrl:
      "https://t4.ftcdn.net/jpg/03/04/06/01/360_F_304060171_OUUSKIITlOLRgnDI1EFO8eSZqOHab6Iq.jpg",
  },
];

/* Todo items shown in the right panel*/
const TODO_LIST = [
  {
    initials: "WH",
    name: "sportwetten-test.org",
    code: "LBO-ECK272",
    label: "Personalization:",
    status: "Completed",
    color: "text-[#079455]",
    time: "5min ago",
    isRead: false,
  },
  {
    initials: "MI",
    name: "immobilien-journal.de",
    code: "LBO-BEW786",
    label: "Text awaiting approval:",
    status: "Action required",
    color: "text-[#ED7300]",
    time: "5min ago",
    isRead: false,
  },
  {
    initials: "BD",
    name: "myworkout-magazin.ch",
    code: "LBO-NBX647",
    label: "Content creation:",
    status: "In progress",
    color: "text-[#2563EB]",
    time: "3d ago",
    isRead: true,
  },
  {
    initials: "MT",
    name: "relax-experten.de",
    code: "LBO-ECK272",
    label: "Delivery:",
    status: "Completed",
    color: "text-[#079455]",
    time: "7w ago",
    isRead: true,
  },
];

/**
 * Todos dropdown in the Todos header
 */
function TodosDropdown() {
  const items = [
    { key: "latest", label: <span className="text-[#2B456B]">Latest</span> },
    { key: "popular", label: <span className="text-[#2B456B]">Popular</span> },
    {
      key: "trending",
      label: <span className="text-[#2B456B]">Trending</span>,
    },
  ];

  return (
    <Dropdown menu={{ items }} trigger={["click"]} placement="bottomRight">
      <Button
        type="default"
        className="!rounded-full !bg-[#F5F8FA] !px-3 !py-[5px] !h-auto !text-[16px] !leading-6 !font-medium !text-[#2B456B] flex items-center gap-2"
      >
        <CaretDownOutlined /> Show all
      </Button>
    </Dropdown>
  );
}


type StepLabel = "Last step" | "Current step" | "Next step";

const DashboardOverview = () => {
  /**
   * Step tiles shown under the progress bar
   */
  const stepItems: Array<{ label: StepLabel; value: string }> = [
    { label: "Last step", value: ACTIVE_BOOKING.steps.last },
    { label: "Current step", value: ACTIVE_BOOKING.steps.current },
    { label: "Next step", value: ACTIVE_BOOKING.steps.next },
  ];

  /**
   * Tooltip labels for each progress segment
   */
  const progressTooltips = ACTIVE_BOOKING.progressTooltips as readonly [
    "Briefing",
    "Requirements",
    "Customize Order",
    "Content Creations",
    "Inquiry with Publisher",
    "Publisher Confirmation",
    "Delivery",
  ];

  return (
    <div className="mt-12 grid grid-cols-3 gap-8">
      {/* LEFT BOOKINGS SECTION */}
      <div className="col-span-2 rounded-[20px] bg-white p-8">
        {/* BOOKINGS HEADER */}
        <div className="flex items-center justify-between">
          <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
            Buchungen
          </div>

          <div className="flex items-center gap-3">
            {/* SEARCH INPUT */}
            <Input
              prefix={
                <SearchOutlined
                  style={{
                    width: 18,
                    height: 18,
                    fontSize: 18,
                    color: "#475467",
                  }}
                />
              }
              placeholder="Search order/project"
              className="!w-[214px] !h-[42px] !rounded-[1000px] !bg-[#F5F8FA] !border-0"
              styles={{
                input: {
                  fontFamily: "Euclid Circular B, sans-serif",
                  fontWeight: 500,
                  fontSize: 16,
                  lineHeight: "20px",
                  letterSpacing: "0%",
                  background: "transparent",
                  color: "#2B456B",
                },
              }}
            />

            {/* HEADER ACTION BUTTON */}
            <Button
              type="default"
              shape="circle"
              className="!w-[42px] !h-[42px] !bg-[#F5F8FA] !border-0 flex items-center justify-center"
              icon={<ArrowRightIcon className="w-5 stroke-[#2B456B]!" />}
            />
          </div>
        </div>

        {/* ACTIVE BOOKING CARD */}
        <div className="mt-6 rounded-[16px] bg-[#F5F8FA] p-6">
          <div className="flex items-center justify-between">
            {/* ACTIVE BOOKING LEFT SIDE */}
            <div className="flex items-center gap-4">
              {/* ACTIVE BOOKING INITIAL */}
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFAEB] text-[#ED7300] font-bold uppercase">
                {ACTIVE_BOOKING.initial}
              </div>

              <div>
                {/* ACTIVE BOOKING DOMAIN */}
                <div className="font-medium text-[16px] leading-6 text-[#2B456B]">
                  {ACTIVE_BOOKING.name}
                </div>

                {/* ACTIVE BOOKING ORDER META */}
                <div className="text-[14px] leading-6 text-[#475467]">
                  Order #{ACTIVE_BOOKING.orderId} · Order date{" "}
                  {ACTIVE_BOOKING.date}
                </div>
              </div>
            </div>

            {/* ACTIVE BOOKING RIGHT SIDE */}
            <div className="flex items-center gap-2">
              {/* OPEN BOOKING BUTTON */}
              <Button
                type="default"
                shape="circle"
                className="!h-[34px] !w-[34px] !min-h-[34px] !min-w-[34px] !bg-white !border-0 flex items-center justify-center"
                icon={<ArrowRightIcon className="w-4 stroke-[#2B456B]!" />}
              />

              {/* ACTIVE BOOKING STATUS TAG */}
              <div className="flex items-center gap-2 rounded-full bg-[#D7F2FF] px-3 py-[5px] text-[14px] leading-6 font-medium text-[#198CFF]">
                <InProgressIcon />
                <span>{ACTIVE_BOOKING.tag}</span>
              </div>
            </div>
          </div>

          {/* PROGRESS BAR */}
          <div className="mt-6">
            <div className="flex gap-2">
              {ACTIVE_BOOKING.progress.map((step, idx) => {
                const tooltipLabel = progressTooltips[idx] ?? `Step ${idx + 1}`;

                return (
                  <Tooltip
                    key={idx}
                    title={tooltipLabel}
                    placement="top"
                    color="#2B456B"
                    styles={{
                      body: {
                        fontFamily: "Euclid Circular A, sans-serif",
                        fontWeight: 300,
                        fontSize: 12,
                        lineHeight: "18px",
                        letterSpacing: "0%",
                        color: "#FFFFFF",
                        backgroundColor: "#2B456B",
                        padding: "6px 8px",
                        borderRadius: 8,
                        width: "max-content",
                        maxWidth: 220,
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                        textAlign: "center",
                        boxShadow:
                          "0px 4px 6px -2px #10182808, 0px 12px 16px -4px #10182814",
                      },
                    }}
                  >
                    <div
                      className={`h-2 w-1/4 rounded-full cursor-pointer ${
                        step ? "bg-[#3E4FEA]" : "bg-[#EAECF0]"
                      }`}
                      style={{
                        boxShadow: step ? "0px 0px 4px 0px #3E4FEA" : "none",
                      }}
                    />
                  </Tooltip>
                );
              })}
            </div>

            {/* STEP TILES */}
            <div className="mt-6 grid grid-cols-3 gap-6">
              {stepItems.map((s) => (
                <div key={s.label}>
                  {/* STEP LABEL */}
                  <div className="inline-flex text-[14px] leading-6 text-[#ABABAB]">
                    {s.label}
                  </div>

                  {/* STEP VALUE */}
                  <div className="text-[14px] leading-6 font-medium text-[#2B456B]">
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* OTHER BOOKINGS LIST */}
        <div className="mt-6 space-y-4">
          {OTHER_BOOKINGS.map((item, i) => {
            const isWarn = item.status === "Aktion erforderlich";

            return (
              <div
                key={i}
                className="flex items-center justify-between rounded-[12px] px-2 py-4 transition hover:bg-[#FAFBFC]"
              >
                {/* OTHER BOOKING */}
                <div className="flex items-center gap-4">
                  <div className="relative h-10 w-10 shrink-0">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        className="rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-full bg-[#F5F8FA] font-semibold text-[#2B456B]">
                        {item.name[0].toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col">
                    {/* OTHER BOOKING DOMAIN */}
                    <div className="text-[14px] font-medium leading-6 text-[#2B456B]">
                      {item.name}
                    </div>

                    {/* OTHER BOOKING ORDER META */}
                    <div className="text-[14px] leading-6 text-[#475467]">
                      Order #{item.orderId} · Date {item.date}
                    </div>
                  </div>
                </div>

                {/* OTHER BOOKING STATUS CHIP */}
                <div
                  className="flex items-center gap-2 rounded-full px-3 py-[5px] text-[14px] leading-6 font-medium"
                  style={{
                    backgroundColor: isWarn ? "#FFFAEB" : "#FEF3F2",
                    color: isWarn ? "#ED7300" : "#B42318",
                  }}
                >
                  {isWarn ? <WarningIcon /> : <ErrorIcon />}
                  <span>{item.status}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT TODOS SECTION */}
      <div className="col-span-1 rounded-[20px] bg-white p-8">
        {/* TODOS HEADER */}
        <div className="flex items-center justify-between">
          <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
            Todos
          </div>
          <TodosDropdown />
        </div>

        {/* TODOS LIST */}
        <div className="mt-6 divide-y divide-[#EAECF0]">
          {TODO_LIST.map((todo, i) => (
            <div key={i} className="py-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4">
                  {/* TODO AVATAR */}
                  <div className="relative">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F8FA] text-[14px] leading-6 font-semibold text-[#2B456B]">
                      {todo.initials}
                    </div>

                    {/* TODO UNREAD INDICATOR */}
                    {!todo.isRead && (
                      <span className="absolute bottom-2 left-0 h-3 w-3 rounded-full bg-[#3E4FEA] ring-2 ring-white" />
                    )}
                  </div>

                  <div>
                    {/* TODO TITLE */}
                    <div className="text-[16px] font-semibold leading-6 text-[#2B456B]">
                      {todo.name}
                    </div>

                    {/* TODO CODE */}
                    <div className="text-[14px] leading-6 text-[#475467]">
                      {todo.code}
                    </div>
                  </div>
                </div>

                {/* TODO TIME */}
                <span className="h-4 leading-4 text-[16px] text-[#667085]">
                  {todo.time}
                </span>
              </div>

              {/* TODO STATUS LINE */}
              <div className="mt-3 text-[14px] leading-6 text-[#2B456B]">
                {todo.label}{" "}
                <span
                  className={`inline-flex items-center gap-1 font-medium ${todo.color}`}
                >
                  {todo.status}
                  <ArrowUpRightSvg />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
