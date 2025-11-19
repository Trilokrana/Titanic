// 'use client'
// import Button from "@/components/Customized/Button";
// import ErrorBanner from "@/components/Customized/ErrorBanner";
// import BasicMeta from "@/components/Others/BasicMeta";
// import ProductsTable from "@/components/Tables/ProductsTable";
// import { ConfigProvider, Segmented, Tabs } from "antd";
// import { useLocale, useTranslations } from "next-intl";
// import { Inter } from "next/font/google";
// import Link from "next/link";
// import { useState } from "react";
// import styled from "styled-components";
// const inter = Inter({ subsets: ["latin"] });

// const HeadingText = styled.div`
//   font-size: 40px;
//   font-weight: 700;
//   line-height: 50px;
//   letter-spacing: -0.8px;

//   background: linear-gradient(180deg, #f8f5ff 0%, #bcabf3 100%);
//   background-clip: text;
//   -webkit-background-clip: text;
//   -webkit-text-fill-color: transparent;
// `;

// const StyledSegmented = styled(Segmented)`
//   .ant-segmented-group {
//     gap: 12px;
//   }
//   .ant-segmented-item {
//     height: 40px;
//     position: relative;

//     display: flex;
//     justify-content: center;
//     align-items: center;
//   }
//   .ant-segmented-item:hover {
//     height: 40px;
//   }
//   .ant-segmented-item-label {
//     color: #475467;
//     font-weight: 400;
//   }
//   .ant-segmented-item-selected {
//     box-shadow: none;

//     .ant-segmented-item-label {
//       color: #475467;
//       font-weight: 500;
//     }
//   }
//   .ant-segmented-item-label {
//     line-height: 40px;
//     padding-left: 12px;
//     padding-right: 12px;

//     display: flex;
//     justify-content: center;
//     align-items: center;
//   }
// `;

// export default function dashboard() {
//   const t = useTranslations("global");
//     const lang = useLocale();
//   const [tab, setTab] = useState("DEALS");
//   const TabsList = [
//     {
//       value: "DEALS",
//       label: "Deals",
//     },
//     {
//       value: "EXPLICIT_DEALS",
//       label: t("Special Topics Deals"),
//     },
//   ];

//   return (
//     <div>
//       <BasicMeta title="Dashboard" />
//       <ConfigProvider
//         theme={{
//           token: {
//             fontFamily: inter.style.fontFamily,
//             borderRadius: 4,
//           },
//           components: {
//             Button: {
//               defaultBg: "#F5F8FA",
//               defaultActiveBg: "#f1f4f6",
//               defaultHoverBg: "#f1f4f6",
//               defaultActiveColor: "#475467",
//               defaultHoverColor: "#475467",
//               fontSize: 12,
//               fontWeightStrong: 500,
//             },
//             Segmented: {
//               trackBg: "white",
//               itemSelectedBg: "#F5F8FA",
//               itemHoverBg: "#FAFBFC",
//               itemActiveBg: "#F5F8FA",
//             },
//             Select: {
//               colorTextPlaceholder: "#475467",
//               fontSize: 12,
//               fontWeightStrong: 500,
//               selectorBg: "#F5F8FA",
//             },
//             Input: {
//               colorTextPlaceholder: "#475467",
//               fontSize: 12,
//               fontWeightStrong: 500,
//             },
//             Table: {
//               borderColor: "#EAECF0",
//               headerBg: "white",
//               headerSplitColor: "transparent",
//               cellPaddingBlock: 16,
//               cellPaddingInline: 24,
//               rowHoverBg: "#FAFBFC",
//             },
//             Pagination: {
//               itemActiveBg: "#F9FAFB",
//               fontSize: 120,
//             },
//             Menu: {
//               fontSize: 12,
//               padding: 16,
//               itemHeight: 34,
//             },
//           },
//         }}
//       >
//         <div className="grid grid-cols-12 gap-x-[34px] gap-y-[28px]">
//           <ErrorBanner
//             containerProps={{
//               className: "col-span-12 rounded-lg overflow-hidden",
//             }}
//           />
//           <div className="col-span-12 bg-[#151E34] rounded-[8px] p-[35px] flex items-center justify-between gap-[32px] relative overflow-hidden">
//             <div>
//               <HeadingText>
//                 {lang === "de" ? (
//                   <>
//                     Entdecke das Linkbuilding der
//                     <br />
//                     nächsten Generation.
//                   </>
//                 ) : (
//                   <>
//                     Discover the next generation of <br /> link building.
//                   </>
//                 )}
//               </HeadingText>

//               <div className="w-[500px] mt-[30px] text-14 leading-24 text-[#E6E8EA]">
//                 {t(
//                   "Erhalte innerhalb von wenigen Sekunden Backlink-Empfehlungen, die deine Google Rankings nachhaltig in TOP-Positionen befördern. Alles was du dazu brauchst ist ein Keyword und deine Domain."
//                 )}
//                 {t("Unsere")}{" "}
//                 <span className="font-bold">
//                   <span className="text-[#E1FF00]">Link</span>finder Ai
//                 </span>{" "}
//                 {t("erledigt den Rest für dich - vollautomatisiert.")}
//               </div>

//               <div className="mt-[38px] flex items-center gap-[24px]">
//                 <Link href="/linkfinder-ai">
//                   <Button
//                     $color="#E1FF00"
//                     className="w-[185px] h-[44px] text-[#1A2742] text-14 font-semibold border-0"
//                   >
//                     {t("Jetzt ausprobieren!")}
//                   </Button>
//                 </Link>
//               </div>
//             </div>

//             <div className="flex-1 w-full h-full relative">
//               {/* <iframe
//               src="https://player.vimeo.com/video/913053460?badge=0&autopause=0&player_id=0&app_id=58479"
//               className="w-full h-full absolute z-[2] top-0 left-0"
//               frameBorder={0}
//               allow="autoplay; fullscreen; picture-in-picture"
//               allowFullScreen
//             /> */}

//               <iframe
//                 width={480}
//                 height={270}
//                 className="w-full rounded-[12px] absolute z-[2] top-[50%] translate-y-[-50%] left-0"
//                 src="https://www.youtube.com/embed/qgfVxmVI7Hg?autoplay=0&controls=1&modestbranding=1&rel=0"
//                 title="YouTube video player"
//                 frameBorder={0}
//                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
//                 allowFullScreen
//               />
//             </div>

//             <img
//               src="/assets/svg/ai-search-bg.svg"
//               alt="background"
//               className="absolute -top-[80px] -right-[160px]"
//             />
//           </div>

//           {/* <div className="col-span-8 pb-[20px] bg-white rounded-[8px]">
//           <div className="py-5 px-6 text-16 font-semibold text-dark1">
//             Hey {customer?.FNAME}, {t("Welcome to Linkbroker!")}
//           </div>
//           <hr className="w-full border-gray-100" />
//           <div className="py-5 pt-8 px-6">
//             <div className="pl-4 text-[15px] leading-24 text-content">
//               <ul className="list-disc">
//                 <li className="pb-5">{t("Paragraph 1")}</li>
//                 <li>{t("Paragraph 2")}</li>
//               </ul>
//             </div>
//           </div>
//         </div>

//         <div className="col-span-4 bg-white rounded-[8px] relative">
//           <div className="py-5 px-6 text-16 font-semibold text-content">
//             {t("Do you have any questions?")}
//           </div>
//           <hr className="w-full border-gray-100" />
//           <div className="py-5 px-6">
//             <div className="z-[2] absolute text-[15px] leading-24 text-content">
//               <div className="max-w-[180px]">
//                 {t("happy to find you the best backlinks")}
//               </div>
//               <Button
//                 id="launch-chat"
//                 type="primary"
//                 $color="#369F17"
//                 className="mt-5 w-[160px] h-[36px] text-14 font-semibold"
//               >
//                 {t("Chat now!")}
//               </Button>
//             </div>

//             <img
//               src="/assets/png/man-image.png"
//               alt="man-smiling"
//               className="w-[45%] max-h-full z-0 absolute bottom-0 right-0"
//             />
//           </div>
//         </div> */}

//           <div className="col-span-12 bg-white min-h-[50px] px-[16px] py-[8px] rounded-[6px] flex items-center">
//             <StyledSegmented
//               options={TabsList.map((i) => ({
//                 ...i,
//                 label: typeof i.label == "string" ? t(i.label) : i.label,
//               }))}
//               value={tab}
//               onChange={(value) => {
//                 setTab(value as string);
//               }}
//             />
//           </div>

//           <div className="col-span-12 bg-white rounded-[8px] relative">
//             <div className="py-5 px-6 text-16 font-semibold text-content">
//               {t("Deals")}
//             </div>
//             <hr className="w-full border-gray-100" />
//             <Tabs activeKey={tab} tabBarStyle={{ display: "none" }}>
//               <Tabs.TabPane key="DEALS">
//                 <ProductsTable
//                   section="DEALS"
//                   hideFilters={true}
//                   hidePagination={false}
//                 />
//               </Tabs.TabPane>
//               <Tabs.TabPane key="EXPLICIT_DEALS">
//                 <ProductsTable
//                   section="EXPLICIT_DEALS"
//                   hideFilters={true}
//                   hidePagination={false}
//                 />
//               </Tabs.TabPane>
//             </Tabs>
//           </div>
//         </div>
//       </ConfigProvider>
//     </div>
//   );
// }
