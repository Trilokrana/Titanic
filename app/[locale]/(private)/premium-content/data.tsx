"use client";
import Button from "@/components/Customized/Button";
import {
    AiDetectionIllustration,
    KeywordsIllustration,
    SeoRankIllustration,
    SomeDetailsIllustration,
} from "@/components/Customized/Illustrations";
import { ExclamationIcon } from "@/components/Icons";
import PremiumContentModal from "@/components/Modals/Others/PremiumContentModal";
import BasicMeta from "@/components/Others/BasicMeta";
import { useShared } from "@/context/SharedContext";
import {
    PremiumContentFaqs,
    PremiumContentMeetLinkDE,
    PremiumContentMeetLinkEN,
    PremiumContentPlans,
} from "@/data/premium-content";
import { Tooltip } from "antd";
import clsx from "clsx";
import { useTranslations, useLocale } from "next-intl";
import React, { useState } from "react";

interface IStyledAnsProps {
    showMore: any;
    index: number;
}

export default function PremiumContent() {
    const t = useTranslations("premium_content");
    const lang = useLocale();
    const { customer } = useShared();

    const [configModalOpen, setConfigModalOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

    const handleSelectPlan = (plan: string) => {
        setSelectedPlan(plan);
        setConfigModalOpen(true);
    };

    const handleConfigModalClose = () => {
        setConfigModalOpen(false);
        setSelectedPlan(null);
    };

    return (
        <>
            <PremiumContentModal
                open={configModalOpen}
                selectedPlan={selectedPlan}
                onCancel={handleConfigModalClose}
            />

            <BasicMeta title="Premium Content" />

            <div className="bg-white p-[32px] text-[#344054] rounded-[6px]">
                <div className="grid grid-cols-6 gap-[26px] mt-[32px]">
                    <div className="mb-[32px] col-span-3">
                        <div className="text-[32px] leading-[41px] font-bold">

                            {t.rich("hero_line_1", {
                                blue: (chunks) => (
                                    <span className="text-[#1A73E8]">{chunks}</span>
                                ),
                            })}
                            <br />
                            {t("hero_line_2")}
                        </div>
                        <div className="mt-[14px] text-14 leading-24">
                            {t.rich("hero_desc_1", {
                                b: (chunks) => <span className="font-bold">{chunks}</span>,
                            })}
                            <br /><br />
                            {t.rich("hero_desc_2", {
                                b: (chunks) => <span className="font-bold">{chunks}</span>,
                            })}
                        </div>
                    </div>

                    <div className="mb-[32px] col-span-3 text-content rounded-[8px] bg-[#1A2742] text-white">
                        <div className="flex-1 w-full h-full relative">
                            <iframe
                                width={480}
                                height={270}
                                className="w-full rounded-[12px] absolute z-[2] top-[50%] translate-y-[-50%] left-0"
                                src="https://www.youtube.com/embed/LfXpRSLDGb4?autoplay=0&controls=1&modestbranding=1&rel=0"
                                title="YouTube video player"
                                frameBorder={0}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                            />
                        </div>
                    </div>

                    <div className="col-span-2 px-[24px] py-[32px] rounded-[4px] bg-[#F5F8FA] flex flex-col items-center justify-center gap-[30px]">
                        <AiDetectionIllustration />

                        <div>
                            <div className="text-18 font-semibold leading-22">
                                Next Level KI-Content
                            </div>
                            <div className="mt-[12px] text-14 leading-22 text-[#344054]">
                                {t.rich("feature_ai_desc", {
                                    b: (chunks) => <span className="font-bold">{chunks}</span>,
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="col-span-2 px-[24px] py-[32px] rounded-[4px] bg-[#F5F8FA] flex flex-col items-center justify-center gap-[30px]">
                        <div>
                            <div className="text-18 font-semibold leading-22">
                                {t("Keyword Research")}
                            </div>
                            <div className="mt-[12px] text-14 leading-22 text-[#344054]">
                                {t.rich("keyword_research_desc", {
                                    b: (chunks) => <span className="font-bold">{chunks}</span>,
                                })}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-y-[8px] gap-x-[4px]">
                            {[
                                { label: "certified translation", value: 3 },
                                { label: "translation", value: 17 },
                                { label: "translations", value: 2 },
                                { label: "documents", value: 1 },
                                { label: "certified translation", value: 7 },
                            ].map((i, index) => (
                                <div key={index} className="overflow-hidden bg-[#C6F6D5] border border-[#C6F6D5] rounded-[24px] h-[24px] pl-[12px] flex items-center justify-between">
                                    <div className="flex-1 text-[13px] text-[#22543D] pr-[8px]">
                                        {t(i.label)}
                                    </div>
                                    <div className="bg-[#F0FFF4] rounded-r-[24px] pl-[8px] pr-[12px] text-[13px] text-[#22543D] font-semibold">
                                        {i.value}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="col-span-2 px-[24px] py-[32px] rounded-[4px] bg-[#F5F8FA] flex flex-col items-center justify-center gap-[30px]">
                        <SeoRankIllustration />

                        <div>
                            <div className="text-18 font-semibold leading-22">
                                {t("Content Optimisation")}
                            </div>
                            <div className="mt-[12px] text-14 leading-22 text-[#344054]">
                                {t.rich("content_optimisation_desc", {
                                    b: (chunks) => <span className="font-bold">{chunks}</span>,
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="col-span-3 px-[24px] py-[32px] rounded-[4px] bg-[#F5F8FA] flex flex-col items-start justify-center gap-[30px]">
                        <SomeDetailsIllustration />

                        <div>
                            <div className="text-18 font-semibold leading-22">
                                {t("TOP Google-Rankings")}
                            </div>
                            <div className="mt-[12px] text-14 leading-22 text-[#344054]">
                                {t.rich("top_rankings_desc", {
                                    b: (chunks) => <span className="font-bold">{chunks}</span>,
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="col-span-3 px-[24px] py-[32px] rounded-[4px] bg-[#F5F8FA] flex flex-col items-center justify-center gap-[30px]">
                        <div>
                            <div className="text-18 font-semibold leading-22">
                                {t("Money-back Guarantee")}
                            </div>
                            <div className="mt-[12px] text-14 leading-22 text-[#344054]">
                                {t("money_back_desc_1")}
                                <br /><br />
                                {t("money_back_desc_2")}
                                <br /><br />
                                {t("money_back_desc_3")}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white mt-[46px] text-[#475467] rounded-[6px]">
                <table className="rounded-[6px] w-full">
                    <thead className="sticky z-[2] block top-[-25px]">
                        <tr className="flex text-left ">
                            <th
                                scope="row"
                                className="hidden sm:block w-1/5 py-[36px] px-[18px] border-0 border-b bg-white border-[#EAECF0]"
                            />
                            <th
                                scope="col"
                                className="w-1/5 py-[36px] px-[18px]  border-l border-b bg-white border-[#EAECF0]"
                            >
                                <div className="flex flex-col gap-[32px]">
                                    <div className="text-18 font-bold tracking-[1.26px]">
                                        START
                                    </div>

                                    <div>
                                        <div className="flex items-end gap-[8px]">
                                            <span className="text-[40px] leading-[60px] font-semibold text-[#1A73E8]">
                                                {Math.round(279)}
                                            </span>
                                            <span className="pb-[8px] text-14 font-semibold text-[#748195]">
                                                {t("mo")}
                                            </span>
                                        </div>
                                        <div className="flex items-end gap-[8px] line-through">
                                            <span className="text-[16px] font-semibold ">
                                                349{t("mo")}
                                            </span>
                                        </div>

                                        <div className="text-16 mt-[5px] leading-20 font-semibold">
                                            2 {t("Texts per Month")}
                                        </div>
                                        <div className="text-14 mt-[5px] mb-[12px] font-normal leading-20">
                                            {t("approx_words")}
                                        </div>
                                    </div>

                                    <Button
                                        $color="#3D50EA"
                                        type="primary"
                                        className="!h-[50px] !px-[18px] !rounded-[8px] !text-[14px] !font-semibold !shadow-none"
                                        onClick={() => handleSelectPlan("START")}
                                    >
                                        {t("Order now")}
                                    </Button>
                                </div>
                            </th>

                            <th
                                scope="col"
                                className="w-1/5 py-[36px] px-[18px]  border-l border-b bg-white border-[#EAECF0]"
                            >
                                <div className="flex flex-col gap-[32px]">
                                    <div className="text-18 font-bold tracking-[1.26px]">
                                        GROW
                                    </div>

                                    <div>
                                        <div className="flex items-end gap-[8px]">
                                            <span className="text-[40px] leading-[60px] font-semibold text-[#1A73E8]">
                                                {Math.round(419)}
                                            </span>
                                            <span className="pb-[8px] text-14 font-semibold text-[#748195]">
                                                {t("mo")}
                                            </span>
                                        </div>
                                        <div className="flex items-end gap-[8px] line-through">
                                            <span className="text-[16px] font-semibold ">
                                                649{t("mo")}
                                            </span>
                                        </div>

                                        <div className="text-16 mt-[5px] leading-20 font-semibold">
                                            4 {t("Texts per Month")}
                                        </div>
                                        <div className="text-14 mt-[5px] mb-[12px] font-normal leading-20">
                                            {t("approx_words")}
                                        </div>
                                    </div>

                                    <Button
                                        $color="#3D50EA"
                                        type="primary"
                                        className="!h-[50px] !px-[18px] !rounded-[8px] !text-[14px] !font-semibold !shadow-none"
                                        onClick={() => handleSelectPlan("GROW")}
                                    >
                                        {t("Order now")}
                                    </Button>
                                </div>
                            </th>

                            <th
                                scope="col"
                                className="w-1/5 py-[36px] px-[18px]  border-l border-b bg-white border-[#EAECF0]"
                            >
                                <div className="flex flex-col gap-[32px]">
                                    <div className="text-18 font-bold tracking-[1.26px]">
                                        SCALE
                                    </div>

                                    <div>
                                        <div className="flex items-end gap-[8px]">
                                            <span className="text-[40px] leading-[60px] font-semibold text-[#1A73E8]">
                                                {Math.round(959)}
                                            </span>
                                            <span className="pb-[8px] text-14 font-semibold text-[#748195]">
                                                {t("mo")}
                                            </span>
                                        </div>
                                        <div className="flex items-end gap-[8px] line-through">
                                            <span className="text-[16px] font-semibold ">
                                                1199{t("mo")}
                                            </span>
                                        </div>

                                        <div className="text-16 mt-[5px] leading-20 font-semibold">
                                            8 {t("Texts per Month")}
                                        </div>
                                        <div className="text-14 mt-[5px] mb-[12px] font-normal leading-20">
                                            {t("approx_words")}
                                        </div>
                                    </div>

                                    <Button
                                        $color="#3D50EA"
                                        type="primary"
                                        className="!h-[50px] !px-[18px] !rounded-[8px] !text-[14px] !font-semibold !shadow-none"
                                        onClick={() => handleSelectPlan("SCALE")}
                                    >
                                        {t("Order now")}
                                    </Button>
                                </div>
                            </th>

                            <th
                                scope="col"
                                className="w-1/5 py-[36px] px-[18px] border border-t-0 border-r-0 rounded-tr bg-white border-[#EAECF0]"
                            >
                                <div className="flex flex-col gap-[32px]">
                                    <div className="text-18 font-bold tracking-[1.26px]">
                                        ENTERPRISE
                                    </div>

                                    <div>
                                        <div className="flex items-end gap-[4px]">
                                            <span className="whitespace-nowrap text-[40px] leading-[60px] font-semibold text-[#475467]">
                                                {t("from")} {Math.round(1039)}€
                                            </span>
                                            <span className="pb-[8px] text-14 font-semibold text-[#748195]">
                                                {t("mo")}
                                            </span>
                                        </div>
                                        <div className="flex items-end gap-[8px] line-through">
                                            <span className="text-[16px] font-semibold ">
                                                {t("from")} 1299€ {t("mo")}
                                            </span>
                                        </div>

                                        <div className="text-16 mt-[5px] leading-20 font-semibold">
                                            {t("Personalised")}
                                        </div>
                                        <div className="text-14 mt-[5px] mb-[12px] font-normal leading-20">
                                            {t("approx_words")}
                                        </div>
                                    </div>

                                    <Button
                                        target="_blank"
                                        href={
                                            lang === "de"
                                                ? PremiumContentMeetLinkDE
                                                : PremiumContentMeetLinkEN
                                        }
                                        $color="#EDF2F6"
                                        type="primary"
                                        className="!h-[50px] !px-[18px] !rounded-[8px] !text-[14px] !font-semibold !shadow-none !text-[#475467]"
                                    >
                                        {t("Contact Sales!")}
                                    </Button>
                                </div>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {PremiumContentPlans.details.map((item, index) => (
                            <React.Fragment key={item.group}>
                                <tr className="flex text-left">
                                    <td className="p-[24px] uppercase border border-x-0 border-t-0 border-[#EAECF0] min-w-full border-b-0 u-slab text-[#475467A8] font-bold text-18 tracking-[1px]">
                                        {t(item.group)}
                                    </td>
                                </tr>
                                {item.data.map((obj, index) => (
                                    <tr
                                        key={obj.title}
                                        className="flex text-left text-sm no-wrap"
                                    >
                                        <th
                                            scope="col"
                                            className="min-w-0 w-1/5 px-[25px] py-[32px] border border-x-0  border-[#EAECF0] border-b flex items-center"
                                        >
                                            <Tooltip
                                                title={
                                                    <div className="text-12 leading-18">
                                                        {t(obj.tooltip ?? "")}
                                                    </div>
                                                }
                                                color="#475467"
                                                styles={{
                                                    body: {
                                                        padding: "8px 12px",
                                                        color: "#FFFFFF",
                                                    },
                                                }}
                                            >
                                                <div className="flex-1 flex items-center justify-between cursor-pointer">
                                                    <div className="text-14 font-semibold text-[#4A5568] border-b-2 border-dashed border-[#4A556880]">
                                                        {t(obj.title)}
                                                    </div>

                                                    <ExclamationIcon className="w-[14px] h-[14px]" />
                                                </div>
                                            </Tooltip>
                                        </th>
                                        {obj.values.map((value, index) => (
                                            <td
                                                key={index}
                                                className={clsx(
                                                    "w-1/5 px-[25px] border-[#EAECF0] border border-r-0"
                                                )}
                                            >
                                                <div
                                                    className={clsx(
                                                        "w-full h-full flex flex-col justify-center",
                                                        {
                                                            "items-center": !(
                                                                value?.primaryText && value?.secondaryText
                                                            ),
                                                            "items-start":
                                                                value?.primaryText || value?.secondaryText,
                                                            "opacity-[0.33]":
                                                                (value?.primaryText || value?.secondaryText) &&
                                                                !value.available &&
                                                                value.available != undefined,
                                                        }
                                                    )}
                                                >
                                                    {!!value?.primaryText && (
                                                        <div className="text-[#4A5568] text-14 leading-24 font-medium">
                                                            {t(value?.primaryText)}
                                                        </div>
                                                    )}
                                                    {!!value?.secondaryText && (
                                                        <div className="text-[#718096] text-14 leading-18">
                                                            {t(value?.secondaryText)}
                                                        </div>
                                                    )}
                                                    {!(value?.primaryText || value?.secondaryText) && (
                                                        <>
                                                            {value.available ? (
                                                                <svg
                                                                    width="18"
                                                                    height="18"
                                                                    viewBox="0 0 18 18"
                                                                    fill="none"
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                >
                                                                    <path
                                                                        fillRule="evenodd"
                                                                        clipRule="evenodd"
                                                                        d="M9 18C11.3869 18 13.6761 17.0518 15.364 15.364C17.0518 13.6761 18 11.3869 18 9C18 6.61305 17.0518 4.32387 15.364 2.63604C13.6761 0.948212 11.3869 0 9 0C6.61305 0 4.32387 0.948212 2.63604 2.63604C0.948212 4.32387 0 6.61305 0 9C0 11.3869 0.948212 13.6761 2.63604 15.364C4.32387 17.0518 6.61305 18 9 18ZM13.3391 6.96488C13.4043 6.8752 13.4511 6.77357 13.477 6.66578C13.5029 6.558 13.5073 6.44618 13.4899 6.3367C13.4726 6.22722 13.4339 6.12222 13.3759 6.02771C13.318 5.9332 13.2421 5.85103 13.1524 5.78588C13.0627 5.72072 12.9611 5.67387 12.8533 5.648C12.7455 5.62212 12.6337 5.61773 12.5242 5.63507C12.4147 5.65241 12.3097 5.69115 12.2152 5.74907C12.1207 5.80698 12.0385 5.88295 11.9734 5.97262L8.055 11.3614L5.94 9.24638C5.86213 9.16583 5.76899 9.10159 5.66603 9.05742C5.56307 9.01325 5.45234 8.99003 5.34031 8.98911C5.22828 8.98819 5.11719 9.00959 5.01351 9.05206C4.90984 9.09453 4.81566 9.15723 4.73648 9.23649C4.65729 9.31575 4.59469 9.40998 4.55231 9.5137C4.50994 9.61741 4.48864 9.72852 4.48967 9.84056C4.49069 9.95259 4.51402 10.0633 4.55829 10.1662C4.60256 10.2691 4.66688 10.3622 4.7475 10.44L7.56 13.2525C7.6462 13.3388 7.75008 13.4053 7.86448 13.4475C7.97887 13.4898 8.10106 13.5067 8.22264 13.4972C8.34421 13.4877 8.46228 13.452 8.56871 13.3924C8.67513 13.3329 8.76739 13.251 8.83913 13.1524L13.3391 6.96488Z"
                                                                        fill="#2F855A"
                                                                    />
                                                                </svg>
                                                            ) : (
                                                                <svg
                                                                    width={18}
                                                                    height={18}
                                                                    viewBox="0 0 18 18"
                                                                    fill="none"
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                >
                                                                    <path
                                                                        fillRule="evenodd"
                                                                        clipRule="evenodd"
                                                                        d="M9 18C11.3869 18 13.6761 17.0518 15.364 15.364C17.0518 13.6761 18 11.3869 18 9C18 6.61305 17.0518 4.32387 15.364 2.63604C13.6761 0.948212 11.3869 0 9 0C6.61305 0 4.32387 0.948212 2.63604 2.63604C0.948212 4.32387 0 6.61305 0 9C0 11.3869 0.948212 13.6761 2.63604 15.364C4.32387 17.0518 6.61305 18 9 18ZM7.065 5.8725C6.90505 5.72346 6.6935 5.64232 6.47491 5.64618C6.25632 5.65003 6.04776 5.73859 5.89318 5.89318C5.73859 6.04776 5.65003 6.25632 5.64618 6.47491C5.64232 6.6935 5.72346 6.90505 5.8725 7.065L7.8075 9L5.8725 10.935C5.7896 11.0122 5.72311 11.1054 5.677 11.2089C5.63088 11.3124 5.60608 11.4241 5.60408 11.5374C5.60209 11.6507 5.62293 11.7632 5.66536 11.8683C5.7078 11.9734 5.77096 12.0688 5.85108 12.1489C5.9312 12.229 6.02664 12.2922 6.1317 12.3346C6.23676 12.3771 6.3493 12.3979 6.46259 12.3959C6.57588 12.3939 6.68761 12.3691 6.79111 12.323C6.8946 12.2769 6.98775 12.2104 7.065 12.1275L9 10.1925L10.935 12.1275C11.0122 12.2104 11.1054 12.2769 11.2089 12.323C11.3124 12.3691 11.4241 12.3939 11.5374 12.3959C11.6507 12.3979 11.7632 12.3771 11.8683 12.3346C11.9734 12.2922 12.0688 12.229 12.1489 12.1489C12.229 12.0688 12.2922 11.9734 12.3346 11.8683C12.3771 11.7632 12.3979 11.6507 12.3959 11.5374C12.3939 11.4241 12.3691 11.3124 12.323 11.2089C12.2769 11.1054 12.2104 11.0122 12.1275 10.935L10.1925 9L12.1275 7.065C12.2765 6.90505 12.3577 6.6935 12.3538 6.47491C12.35 6.25632 12.2614 6.04776 12.1068 5.89318C11.9522 5.73859 11.7437 5.65003 11.5251 5.64618C11.3065 5.64232 11.0949 5.72346 10.935 5.8725L9 7.8075L7.065 5.8725Z"
                                                                        fill="#E53E3E"
                                                                    />
                                                                </svg>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </React.Fragment>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="bg-white mt-[46px] p-[32px] text-[#344054] rounded-[6px]">
                <div className="text-[#344054] font-semibold text-[36px] leading-[44px] tracking-[-0.72px]">
                    {t("How it works")}
                </div>

                <div className="mt-[22px] grid grid-cols-6 gap-[22px]">
                    <div className="col-span-2 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
                        <div className="text-[48px] leading-[48px] font-semibold text-[#344054]">
                            01
                        </div>
                        <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
                            {t("Booking")}
                        </div>
                        <div className="text-14 leading-[22px] font-normal text-[#344054]">
                            {t("booking_desc_1")}
                            <br /><br />
                            {t("booking_desc_2")}
                        </div>
                    </div>

                    <div className="col-span-2 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
                        <div className="text-[48px] leading-[48px] font-semibold text-[#344054]">
                            02
                        </div>
                        <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
                            {t("Onboarding")}
                        </div>
                        <div className="text-14 leading-[22px] font-normal text-[#344054]">
                            {t("onboarding_desc")}
                        </div>
                    </div>

                    <div className="col-span-2 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
                        <div className="text-[48px] leading-[48px] font-semibold text-[#344054]">
                            03
                        </div>
                        <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
                            {t("Content Plan")}
                        </div>
                        <div className="text-14 leading-[22px] font-normal text-[#344054]">
                            {t("content_plan_desc_1")}
                            <br /><br />
                            {t("content_plan_desc_2")}
                        </div>
                    </div>

                    <div className="col-span-3 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
                        <div className="text-[48px] leading-[48px] font-semibold text-[#344054]">
                            04
                        </div>
                        <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
                            {t("Content Creation")}
                        </div>
                        <div className="text-14 leading-[22px] font-normal text-[#344054]">
                            {t("content_creation_desc")}
                        </div>
                    </div>

                    <div className="col-span-3 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
                        <div className="text-[48px] leading-[48px] font-semibold text-[#344054]">
                            05
                        </div>
                        <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
                            {t("Publishing")}
                        </div>
                        <div className="text-14 leading-[22px] font-normal text-[#344054]">
                            {t("publishing_desc")}
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white mt-[46px] p-[32px] text-[#344054] rounded-[6px]">
                <div className="text-[#344054] font-semibold text-[36px] leading-[44px] tracking-[-0.72px]">
                    FAQs
                </div>
                <div className="w-2/3 mt-[20px] text-16 leading-[30px] font-normal text-[#6D758F]">
                    {t.rich("faq_intro", {
                        br: () => <br />,
                    })}{" "}
                    <span
                        id="launch-chat"
                        className="text-[#1A73E8] hover:opacity-60 cursor-pointer underline underline-offset-4"
                    >
                        {t("faq_chat_link")}
                    </span>
                </div>

                <div className="my-[48px] grid grid-cols-6 gap-x-[32px] gap-y-[64px]">
                    {PremiumContentFaqs.map((faq, index) => (
                        <div key={index} className="col-span-2">
                            <div className="text-16 leading-[28px] font-semibold text-[#344054]">
                                {t(faq.question)}
                            </div>
                            <div className="text-14 leading-[24px] font-normal text-[#344054]">
                                {t(faq.answer)}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="rounded-[4px] bg-[#F5F8FA] p-[32px] flex items-center justify-between">
                    <div className="w-2/3">
                        <div className="text-20 leading-[30px] font-semibold text-[#344054]">
                            {t("consultation_title")}
                        </div>
                        <div className="mt-[8px] text-16 leading-[28px] font-normal text-[#344054]">
                            {t("Book a free consultation for our Premium Content")}
                        </div>
                    </div>

                    <Button
                        target="_blank"
                        href={
                            lang === "de"
                                ? PremiumContentMeetLinkDE
                                : PremiumContentMeetLinkEN
                        }
                        $color="#3D50EA"
                        type="primary"
                        className="!h-[48px] !w-[230px] !px-[18px] !rounded-[8px] !text-14 !font-semibold !shadow-none"
                    >
                        {t("Book a Consultation!")}
                    </Button>
                </div>
            </div>
        </>
    );
}
