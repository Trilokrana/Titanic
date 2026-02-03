"use client";

import React from "react";
import Image from "next/image";
import Button from "@/components/Customized/Button";
import { DashboardCheckIcon, ArrowUpRightSvg } from "./icons";
import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";

const Meetingbuchen = () => {
  alert("Meetingbuchen");
};

export default function DashboardBanners() {
  const lang = useLocale();
  const t = useTranslations("Dashboard_v2");
  return (
    <div className="w-full">
      <div className="relative overflow-hidden rounded-[20px] min-h-[340px]">
        <div className="absolute inset-0 bg-[#edeffd]" />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to right, transparent 35%, rgba(62, 79, 234, 0.172) 55%, rgba(62, 79, 234, 0.172) 100%)`,
          }}
        />

        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[32%] top-1/2 -translate-y-1/2">
            <Image
              src="/assets/png/dashboard-card4.png"
              alt="Question mark illustration"
              width={467}
              height={467}
              priority
            />
          </div>

          <div className="absolute left-[70%] top-1/2 -translate-y-1/2 ">
            <Image
              src="/assets/png/dashboard-card.png"
              alt="Support confirmation"
              width={307}
              height={317}
              priority
            />
          </div>
        </div>

        <div className="relative z-10 max-w-[520px] p-8">
          <h2 className="font-medium text-2xl leading-[100%] text-[#3E4FEA]">
            {t("SUPPORT_BANNER_HEADING")}
          </h2>

          <p className="mt-3 text-base leading-[24px] text-[#2B456B] max-w-[300px]">
            {t("SUPPORT_BANNER_TEXT")}
          </p>

          <ul className="mt-6 space-y-2">
            <li className="flex items-center gap-3 text-base text-[#2B456B]">
              <DashboardCheckIcon />
              {t("SUPPORT_BANNER_LIST_1")}
            </li>
            <li className="flex items-center gap-3 text-base text-[#2B456B]">
              <DashboardCheckIcon />
              {t("SUPPORT_BANNER_LIST_2")}
            </li>
            <li className="flex items-center gap-3 text-base text-[#2B456B]">
              <DashboardCheckIcon />
              {t("SUPPORT_BANNER_LIST_3")}
            </li>
          </ul>

          <Link
            target="_blank"
            href={
              lang === "de"
                ? "https://calendly.com/d/cpnv-wzq-ztc/personliches-beratungsgesprach"
                : "https://calendly.com/d/cqkv-txq-9p9/personal-consultation"
            }
          >
            <Button
              type="primary"
              onClick={Meetingbuchen}
              className="mt-8 rounded-[42px]! h-12! px-6! text-base! flex items-center gap-2"
            >
              {t("BOOK_A_MEETING")} <ArrowUpRightSvg />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

// "use client";

// import React from "react";
// import Image from "next/image";
// import Button from "@/components/Customized/Button";
// import { DashboardCheckIcon, ArrowUpRightSvg } from "./icons";

// const Meetingbuchen = () => {
//   alert("Meetingbuchen");
// };

// const Mehrerfahren = () => {
//   alert("Mehrerfahren");
// };

// export default function DashboardBanners() {
//   return (
//     <div className="grid grid-cols-2 gap-x-[34px]">
//       {/* LEFT CARD */}
//       <div className="relative overflow-hidden rounded-[20px] bg-white p-8 min-h-[320px]">
//         {/* IMAGE LAYER */}
//         <div className="absolute inset-y-0 right-0 w-1/2 z-0 overflow-hidden">
//           <Image
//             src="/assets/png/dashboard-card1.png"
//             alt="Brands"
//             fill
//             priority
//             className="object-cover scale-110"
//             style={{
//               objectPosition: "left center",
//             }}
//           />

//           {/* LEFT fade */}
//           <div
//             className="absolute inset-0"
//             style={{
//               background: `
//           linear-gradient(
//             to right,
//             #ffffff 0%,
//             rgba(255,255,255,0.95) 18%,
//             rgba(255,255,255,0.6) 32%,
//             transparent 48%
//           )
//         `,
//             }}
//           />
//         </div>

//         {/* CONTENT */}
//         <div className="relative z-10">
//           <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
//             Branchenbucheinträge
//           </div>

//           <div className="mt-6 text-[16px] leading-[23.95px] text-[#2B456B] max-w-lg">
//             um dein Vertrauen bei Kunden und
//             <br />
//             Suchmaschinen zu steigern
//           </div>

//           <ul className="mt-6 space-y-4">
//             <li className="flex items-center gap-3 text-[16px] leading-[22.05px] text-[#2B456B]">
//               <DashboardCheckIcon />
//               Einträge in Branchenverzeichnissen
//             </li>
//             <li className="flex items-center gap-3 text-[16px] leading-[22.05px] text-[#2B456B]">
//               <DashboardCheckIcon />
//               Natürliches Profil durch nofollow Links
//             </li>
//             <li className="flex items-center gap-3 text-[16px] leading-[22.05px] text-[#2B456B]">
//               <DashboardCheckIcon />
//               Ausschließlich seriöse und aktive Portale
//             </li>
//           </ul>

//           <Button
//             type="primary"
//             onClick={Mehrerfahren}
//             className="mt-8 rounded-[42px]! h-12! px-6!
//         font-medium text-[16px]! flex items-center gap-2"
//           >
//             Mehr erfahren <ArrowUpRightSvg />
//           </Button>
//         </div>
//       </div>

//       {/* RIGHT CARD */}
//       <div
//         className="relative overflow-hidden rounded-[20px] p-8 min-h-[320px]"
//         style={{
//           background: `
//       linear-gradient(
//         to right,
//         rgba(62, 79, 234, 0.18) 0%,
//         rgba(62, 79, 234, 0.24) 50%,
//         rgba(62, 79, 234, 0.32) 100%
//       )
//     `,
//         }}
//       >
//         {/* FULL-CARD overlay layer */}
//         <div className="pointer-events-none absolute inset-0">
//           {/* Image */}
//           <div className="absolute right-0 top-0 h-full w-[55%]">
//             <Image
//               src="/assets/png/dashboard-card2.png"
//               alt="Support illustration"
//               fill
//               className="object-contain"
//               priority
//             />
//           </div>

//           {/* Blue glow */}
//           <div
//             className="absolute inset-0"
//             style={{
//               background: `
//         radial-gradient(
//           circle at 75% 50%,
//           rgba(62, 79, 234, 0.45) 0%,
//           rgba(62, 79, 234, 0.28) 30%,
//           rgba(62, 79, 234, 0.14) 55%,
//           transparent 72%
//         )
//       `,
//             }}
//           />

//           {/* white fade */}
//           <div
//             className="absolute inset-0"
//             style={{
//               background: `
//         linear-gradient(
//           to right,
//           rgba(255,255,255,0.92) 0%,
//           rgba(255,255,255,0.65) 28%,
//           rgba(255,255,255,0.25) 45%,
//           transparent 60%
//         )
//       `,
//             }}
//           />
//         </div>

//         <div className="relative z-10">
//           <div className="font-medium text-[24px] leading-[100%] text-[#3E4FEA]">
//             Wir unterstützen dich gerne
//           </div>

//           <div className="mt-6 text-[16px] leading-[23.95px] text-[#2B456B] max-w-lg">
//             um dein Vertrauen bei Kunden und
//             <br />
//             Suchmaschinen zu steigern
//           </div>

//           <ul className="mt-6 space-y-4">
//             <li className="flex items-center gap-3 font-['Euclid Circular B'] font-normal text-[16px] leading-[22.05px] tracking-[0] text-[#2B456B]">
//               <DashboardCheckIcon />
//               Entdecke neue Funktionen
//             </li>
//             <li className="flex items-center gap-3 font-['Euclid Circular B'] font-normal text-[16px] leading-[22.05px] tracking-[0] text-[#2B456B]">
//               <DashboardCheckIcon />
//               Stelle deine Fragen direkt im Call
//             </li>
//             <li className="flex items-center gap-3 font-['Euclid Circular B'] font-normal text-[16px] leading-[22.05px] tracking-[0] text-[#2B456B]">
//               <DashboardCheckIcon />
//               Unser Team ist für dich da
//             </li>
//           </ul>

//           {/*  Button */}
//           <Button
//             type="primary"
//             onClick={Meetingbuchen}
//             className="mt-8 rounded-[42px]! h-12! px-6! font-['Euclid Circular B'] font-medium text-[16px]! leading-[23.95px] tracking-[0] flex items-center gap-2"
//           >
//             Meeting buchen <ArrowUpRightSvg />
//           </Button>
//         </div>
//       </div>
//     </div>
//   );
// }
