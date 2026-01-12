"use client";

import React from "react";
import { SearchOutlined } from "@ant-design/icons";
import Image from "next/image";
import Button from "@/components/Customized/Button";
import { ArrowRightIcon } from "@/components/Icons";

const ACTIVE_BOOKING = {
  initial: "a",
  name: "dewik.de",
  orderId: "XYZ143G",
  date: "01.12.2023",
  tag: "In Bearbeitung",
  progress: [1, 1, 1, 1, 0, 0, 0], // 1 = active/done, 0 = empty
  steps: {
    last: "Customize Order",
    current: "Content Creations",
    next: "Inquiry with Publisher",
  },
};

const OTHER_BOOKINGS = [
  {
    name: "google.com",
    status: "Aktion erforderlich",
    color: "orange",
    orderId: "XYZ143G",
    date: "01.12.2023",
    imageUrl:
      "https://t3.ftcdn.net/jpg/03/88/07/84/240_F_388078454_mKtbdXYF9cyQovCCTsjqI0gbfu7gCcSp.jpg",
  },
  {
    name: "youtube.com",
    status: "Buchung abgelehnt!",
    color: "red",
    orderId: "XYZ143G",
    date: "01.12.2023",
    imageUrl:
      "https://t4.ftcdn.net/jpg/03/04/06/01/360_F_304060171_OUUSKIITlOLRgnDI1EFO8eSZqOHab6Iq.jpg",
  },
  {
    name: "youtube.com",
    status: "Buchung abgelehnt!",
    color: "red",
    orderId: "XYZ143G",
    date: "01.12.2023",
    imageUrl:
      "https://t4.ftcdn.net/jpg/03/04/06/01/360_F_304060171_OUUSKIITlOLRgnDI1EFO8eSZqOHab6Iq.jpg",
  },
];

const TODO_LIST = [
  {
    initials: "WH",
    name: "sportwetten-test.org",
    code: "LBO-ECK272",
    label: "Personalization:",
    status: "Completed",
    color: "text-green-600",
    time: "5min ago",
    isRead: false, //  unread → blue dot
  },
  {
    initials: "MI",
    name: "immobilien-journal.de",
    code: "LBO-BEW786",
    label: "Text awaiting approval:",
    status: "Action required",
    color: "text-orange-500",
    time: "5min ago",
    isRead: false,
  },
  {
    initials: "BD",
    name: "myworkout-magazin.ch",
    code: "LBO-NBX647",
    label: "Content creation:",
    status: "In progress",
    color: "text-blue-500",
    time: "3d ago",
    isRead: true, // read → NO blue dot
  },
  {
    initials: "MT",
    name: "relax-experten.de",
    code: "LBO-ECK272",
    label: "Delivery:",
    status: "Completed",
    color: "text-green-600",
    time: "7w ago",
    isRead: true, // read
  },
];

//Icons
const WarningIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth="1.5"
    stroke="currentColor"
    className="h-5 w-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
    />
  </svg>
);

const ErrorIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth="1.5"
    stroke="currentColor"
    className="h-5 w-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
    />
  </svg>
);

const InProgressIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth="1.5"
    stroke="currentColor"
    className="h-5 w-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
    />
  </svg>
);

const DashboardOverview = () => {
  return (
    <div className="mt-12 grid grid-cols-1 gap-8 xl:grid-cols-3">
      {/* BOOKINGS  */}
      <div className="xl:col-span-2 rounded-3xl bg-white p-6 shadow-sm border">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="font-medium text-[24px] leading-[100%]">
            Buchungen
          </div>

          <div className="flex items-center gap-3">
            {/* Search bar */}
            <div className="flex items-center gap-2 rounded-full bg-[#F5F8FA] px-4 py-2 text-sm text-[#5A6B85]">
              <SearchOutlined className="text-[#5A6B85]" />
              <input
                placeholder="Search order/project"
                className="w-44 bg-transparent text-sm outline-none placeholder:text-[#5A6B85]"
              />
            </div>

            {/* Button */}
            <Button
              type="primary"
              shape="circle"
              size="small"
              $color="#F5F8FA"
              icon={<ArrowRightIcon className="w-5 stroke-[#2B456B]!" />}
            />
          </div>
        </div>

        {/* Active booking */}
        <div className="mt-6 rounded-2xl bg-[#F5F8FA] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600 font-bold uppercase">
                {ACTIVE_BOOKING.initial}
              </div>

              <div>
                <div className="font-medium text-[#2B456B]">
                  {ACTIVE_BOOKING.name}
                </div>
                <div className="text-sm text-[#2B456B]">
                  Order #{ACTIVE_BOOKING.orderId} | Order date{" "}
                  {ACTIVE_BOOKING.date}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Action Button */}
              <Button
                type="primary"
                shape="circle"
                $color="#FFFFFF"
                className="h-[28px] w-[28px] min-h-[28px] min-w-[28px] flex items-center justify-center"
                icon={<ArrowRightIcon className="w-4 stroke-[#2B456B]!" />}
              />

              {/* In Progress Badge */}
              <div className="flex items-center gap-2 rounded-full bg-[#D7F2FF] px-3 py-1 text-xs font-medium text-[#2563EB]">
                <InProgressIcon />
                <span>{ACTIVE_BOOKING.tag}</span>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="mt-6">
            <div className="flex gap-2">
              {ACTIVE_BOOKING.progress.map((step, idx) => (
                <div
                  key={idx}
                  className={`h-2 w-1/4 rounded-full ${
                    step ? "bg-indigo-600" : "bg-gray-200"
                  }`}
                />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 text-sm text-gray-500">
              <div>
                <div className="text-xs">Last step</div>
                <div className="font-medium text-gray-700">
                  {ACTIVE_BOOKING.steps.last}
                </div>
              </div>
              <div>
                <div className="text-xs">Current step</div>
                <div className="font-medium text-gray-700">
                  {ACTIVE_BOOKING.steps.current}
                </div>
              </div>
              <div>
                <div className="text-xs">Next step</div>
                <div className="font-medium text-gray-700">
                  {ACTIVE_BOOKING.steps.next}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Other bookings */}
        <div className="mt-6 space-y-4">
          {OTHER_BOOKINGS.map((item, i) => (
            <div key={i} className="flex items-center justify-between p-4">
              {/* Left:  avatar  + text */}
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
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-gray-100 font-semibold text-gray-600">
                      {item.name[0].toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="flex flex-col">
                  <div className="text-[14px] font-medium leading-[24px] text-[#2B456B]">
                    {item.name}
                  </div>

                  <div className="text-[14px] font-normal leading-[120%] text-[#2B456B]">
                    Order #{item.orderId} | Date {item.date}
                  </div>
                </div>
              </div>

              {/* Right: status */}
              <div
                className="flex items-center gap-1.5 rounded-full px-3 py-1 text-medium font-medium"
                style={{
                  backgroundColor:
                    item.status === "Aktion erforderlich"
                      ? "#FFFAEB"
                      : "#FEF3F2",
                  color:
                    item.status === "Aktion erforderlich"
                      ? "#ED7300"
                      : "#B42318",
                }}
              >
                {item.status === "Aktion erforderlich" ? (
                  <WarningIcon />
                ) : (
                  <ErrorIcon />
                )}

                <span>{item.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TODOS */}
      <div className="rounded-3xl bg-white p-6 shadow-sm border">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="text-xl font-semibold text-[#1F3A5F]">Todos</div>

          <button className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-[#1F3A5F]">
            ▾ Show
          </button>
        </div>

        {/* List */}
        <div className="mt-6 divide-y">
          {TODO_LIST.map((todo, i) => (
            <div key={i} className="py-5">
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <div className="relative">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-[#1F3A5F]">
                      {todo.initials}
                    </div>
                    {!todo.isRead && (
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-blue-600 ring-2 ring-white" />
                    )}
                  </div>

                  <div>
                    <div className="font-semibold text-[#1F3A5F]">
                      {todo.name}
                    </div>
                    <div className="text-sm text-gray-500">{todo.code}</div>
                  </div>
                </div>

                <span className="text-sm text-gray-400">{todo.time}</span>
              </div>
              <div className="mt-3 text-sm text-[#1F3A5F]">
                {todo.label}
                <span className={`font-medium ${todo.color}`}>
                  {" "}{todo.status} ↗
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
