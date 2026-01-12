"use client";

import Image from "next/image";
import { PlayCircleFilled } from "@ant-design/icons";
import { RightOutlined } from "@ant-design/icons";

const LEARNING_LIST = [
  {
    id: 1,
    image: "/assets/png/dashboard-learning1.png",
    duration: "20 min", 
    title: "So haben wir AkkuShop auf Platz 1 bei Google gebracht",
    platform: "YouTube",
    avatar: "/assets/png/avatar1.png",
  },
  {
    id: 2,
    image: "/assets/png/dashboard-learning2.png",
    duration: "20 min",
    title: "So haben wir AkkuShop auf Platz 1 bei Google gebracht",
    platform: "YouTube",
    avatar: "/assets/png/avatar1.png",
  },
];

const NEWS_LIST = [
  {
    id: 1,
    title: "TIER II Linkbuilding: An underrated secret weapon!",
    description:
      "In the dynamic world of search engine optimisation (SEO), backlinks...",
    author: "Matthias Lastowiecki",
    time: "2 mins ago",
    linkLabel: "Blog",
    avatar: "/assets/png/avatar1.png",
    image: "/assets/png/dashboard-news1.png", // optional
  },
  {
    id: 2,
    title: "Bounce Rate",
    description:
      "Stell dir vor, jemand betritt deine Website, und ist sofort wieder weg. Das beschreibt die Bounce Rate...",
    author: "Simon Friedrich",
    time: "2 mins ago",
    linkLabel: "Glossary",
    avatar: "/assets/png/avatar2.png",
    // no image here
  },
];

const QUICK_ACTIONS = [
  {
    id: 1,
    title: "Funktion Anfordern",
    subtitle: "Dive into the editor and",
    icon: "/assets/png/dashboard-Shnellzugriff1.png",
  },
  {
    id: 2,
    title: "Abrechnung",
    subtitle: "Dive into the editor and",
    icon: "/assets/png/dashboard-Shnellzugriff2.png",
  },
  {
    id: 3,
    title: "Benachrichtigungen",
    subtitle: "Dive into the editor and",
    icon: "/assets/png/dashboard-Shnellzugriff3.png",
  },
  {
    id: 4,
    title: "Become a Publisher",
    subtitle: "Dive into the editor and",
    icon: "/assets/png/dashboard-Shnellzugriff4.png",
  },
  {
    id: 5,
    title: "Support",
    subtitle: "Dive into the editor and",
    icon: "/assets/png/dashboard-Shnellzugriff5.png",
  },
];

export default function DashboardLearningNews() {
  return (
    <div className="mt-12 grid grid-cols-1 gap-8 xl:grid-cols-3">
      {/* LEARNING */}
      <div className="rounded-3xl bg-white p-6 shadow-sm border">
        <div className="mb-5 flex items-center justify-between">
          <div className="text-xl font-semibold text-[#1F3A5F]">Learning</div>

          <button className="flex items-center gap-2 rounded-full bg-[#F5F8FA] px-4 py-2 text-sm font-medium text-[#1F3A5F] cursor-pointer">
            ▾ Show all
          </button>
        </div>

        <div className="space-y-8">
          {LEARNING_LIST.map((item) => (
            <div key={item.id}>
              {/* Video Card */}
              <div className="relative overflow-hidden rounded-2xl cursor-pointer">
                <Image
                  src={item.image}
                  alt="Learning"
                  width={500}
                  height={280}
                  className="object-cover"
                />

                {/* Play icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <PlayCircleFilled className="text-[#FFFFFFBF] backdrop-blur-[0.5px] text-6xl opacity-90" />
                </div>

                {/* Duration */}
                <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-[#FFFFFFBF] backdrop-blur-[0.5px] px-3 py-1 text-xs text-[#2B456B]">
                  <Image
                    src="/assets/png/dashboard-youtube-play.png"
                    alt="Play"
                    width={12}
                    height={12}
                    className="opacity-90"
                  />
                  {item.duration}
                </div>
              </div>

              {/* Title with avatar */}
              <div className="mt-4 flex items-start gap-3 cursor-pointer">
                <div className="relative h-9 w-9 shrink-0">
                  <Image
                    src={item.avatar}
                    alt="Author"
                    fill
                    className="rounded-full object-cover"
                  />
                </div>

                <div className="text-[15px] font-semibold leading-[22px] text-[#2B456B]">
                  {item.title}
                </div>
              </div>

              {/* Subtitle */}
              <div className="mt-2 pl-12 text-sm text-gray-500 cursor-pointer">
                Watch Linkbroker on{" "}
                <span className="font-medium text-indigo-600">
                  {item.platform} ↗
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* NEWS */}
      <div className="rounded-3xl bg-white p-6 shadow-sm border overflow-hidden max-w-full">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between max-w-full">
          <div className="text-xl font-semibold text-[#1F3A5F]">News</div>

          <button className="flex items-center gap-2 rounded-full bg-[#F5F8FA] px-4 py-2 text-sm font-medium text-[#1F3A5F] cursor-pointer">
            ▾ Show all
          </button>
        </div>

        {/* Timeline wrapper */}
        <div className="relative pl-12 max-w-full overflow-hidden">
          <div className="absolute left-[18px] top-0 h-full w-[2px] bg-[#E5EDF5]" />

          {NEWS_LIST.map((item) => (
            <div key={item.id} className="relative mb-10 flex gap-4 max-w-full">
              {/* Avatar */}
              <div className="absolute -left-12 top-0 h-9 w-9 shrink-0">
                <Image
                  src={item.avatar}
                  alt={item.author}
                  fill
                  className="rounded-full object-cover"
                />
              </div>

              {/* Content */}
              <div className="max-w-full overflow-hidden">
                {/* image only when backend has it */}
                {item.image && (
                  <button className="mb-4 w-full overflow-hidden rounded-2xl cursor-pointer">
                    <Image
                      src={item.image}
                      alt={item.title}
                      width={600}
                      height={300}
                      className="w-full object-cover"
                    />
                  </button>
                )}

                {/* Title */}
                <div className="text-base font-semibold text-[#2B456B] break-words cursor-pointer">
                  {item.title}
                </div>

                {/* Description */}
                <div className="mt-1 text-sm text-gray-500 break-words cursor-pointer">
                  {item.description}
                </div>

                {/* Meta */}
                <div className="mt-2 text-sm text-gray-400 break-words cursor-pointer">
                  {item.author} · {item.time}
                </div>

                <div className="mt-1 text-sm font-medium text-indigo-600 cursor-pointer">
                  Read more in {item.linkLabel} ↗
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SCHNELLZUGRIFF */}
      <div className="rounded-3xl bg-white px-6 py-10 shadow-sm border">
        <div className="mb-8 text-xl font-semibold text-[#1F3A5F]">
          Schnellzugriff
        </div>

        <div className="divide-y">
          {QUICK_ACTIONS.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between py-8 px-2 rounded-xl transition hover:bg-[#F5F8FA] cursor-pointer"
            >
              {/* Left */}
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className="relative h-10 w-10 shrink-0 rounded-full bg-[#F5F8FA] p-2">
                  <Image
                    src={item.icon}
                    alt={item.title}
                    fill
                    className="object-contain"
                  />
                </div>

                {/* Text */}
                <div>
                  <div className="text-sm font-medium text-[#2B456B]">
                    {item.title}
                  </div>
                  <div className="text-xs text-gray-500">{item.subtitle}</div>
                </div>
              </div>

              {/* Arrow */}
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5F8FA]">
                <RightOutlined className="text-gray-400 text-xs" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
