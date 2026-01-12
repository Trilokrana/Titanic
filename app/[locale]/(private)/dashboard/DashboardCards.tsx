"use client";

import React from "react";
import Image from "next/image";
import { CheckCircleOutlined } from "@ant-design/icons";

const Meetingbuchen = () => {
  alert("Meetingbuchen");
};

const Mehrerfahren = () => {
  alert("Mehrerfahren");
};

const DashboardCards = () => {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 mt-8">
      {/* LEFT CARD  */}  
      <div className="relative overflow-hidden rounded-3xl bg-white border shadow-sm min-h-[320px]">
        {/* IMAGE BACKGROUND */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/assets/png/dashboard-card1.png"
            alt="Brands"
            fill
            priority
            className="object-cover scale-110"
          />
          {/* LEFT FADE */}
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-transparent" />
        </div>

        {/* CONTENT */}
        <div className="relative z-10 p-8">
          <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
            Branchenbucheinträge
          </div>

          <div className="mt-3 text-base text-[#2B456B] max-w-lg">
            um dein Vertrauen bei Kunden und
            <br />
            Suchmaschinen zu steigern
          </div>

          <ul className="mt-6 space-y-4">
            <li className="flex items-center gap-3 text-base text-[#2B456B]">
              <CheckCircleOutlined className="h-5 w-5 text-gray-500" />
              Einträge in Branchenverzeichnissen
            </li>
            <li className="flex items-center gap-3 text-base text-[#2B456B]">
              <CheckCircleOutlined className="h-5 w-5 text-gray-500" />
              Natürliches Profil durch nofollow Links
            </li>
            <li className="flex items-center gap-3 text-base text-[#2B456B]">
              <CheckCircleOutlined className="h-5 w-5 text-gray-500" />
              Ausschließlich seriöse und aktive Portale
            </li>
          </ul>

          <button
            onClick={Mehrerfahren}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Mehr erfahren
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="size-5"
            >
              <path
                fillRule="evenodd"
                d="M5.22 14.78a.75.75 0 0 0 1.06 0l7.22-7.22v5.69a.75.75 0 0 0 1.5 0v-7.5a.75.75 0 0 0-.75-.75h-7.5a.75.75 0 0 0 0 1.5h5.69l-7.22 7.22a.75.75 0 0 0 0 1.06Z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* RIGHT CARD */}
      <div className="relative overflow-hidden rounded-3xl bg-indigo-50 border border-indigo-100 shadow-sm min-h-[320px]">
        {/* IMAGE */}
        <div className="pointer-events-none absolute right-0 top-0 h-full w-[55%]">
          <Image
            src="/assets/png/dashboard-card2.png"
            alt="Support illustration"
            fill
            className="object-contain"
            priority
          />

          {/* Left fade overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 via-indigo-50/80 to-transparent" />
        </div>

        {/* CONTENT */}
        <div className="relative z-10 p-8">
          <div className="font-medium text-[24px] leading-[100%] text-[#3E4FEA]">
            Wir unterstützen dich gerne
          </div>

          <div className="mt-3 text-base text-[#2B456B] max-w-lg">
            um dein Vertrauen bei Kunden und
            <br />
            Suchmaschinen zu steigern
          </div>

          <ul className="mt-6 space-y-4">
            <li className="flex items-center gap-3 text-base text-[#2B456B]">
              <CheckCircleOutlined className="h-5 w-5 text-gray-500" />
              Entdecke neue Funktionen
            </li>
            <li className="flex items-center gap-3 text-base text-[#2B456B]">
              <CheckCircleOutlined className="h-5 w-5 text-gray-500" />
              Stelle deine Fragen direkt im Call
            </li>
            <li className="flex items-center gap-3 text-base text-[#2B456B]">
              <CheckCircleOutlined className="h-5 w-5 text-gray-500" />
              Unser Team ist für dich da
            </li>
          </ul>

          <button
            onClick={Meetingbuchen}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Meeting buchen
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="size-5"
            >
              <path
                fillRule="evenodd"
                d="M5.22 14.78a.75.75 0 0 0 1.06 0l7.22-7.22v5.69a.75.75 0 0 0 1.5 0v-7.5a.75.75 0 0 0-.75-.75h-7.5a.75.75 0 0 0 0 1.5h5.69l-7.22 7.22a.75.75 0 0 0 0 1.06Z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardCards;