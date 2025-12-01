"use client";
import Button from "@/components/Customized/Button";
import { CheckIcon5 } from "@/components/Icons";
import BasicMeta from "@/components/Others/BasicMeta";
import { useShared } from "@/context/SharedContext";
import { DisavowFaqs } from "@/data/disavow";
import { OT_PRODUCT } from "@/types/ot-products";
import Axios from "@/utils/axios";
import { MinusIcon, PlusIcon } from "@heroicons/react/24/outline";
import { loadStripe } from "@stripe/stripe-js";
import { message, Spin } from "antd";
import clsx from "clsx";
import { useTranslations } from "next-intl";


import { useEffect, useState } from "react";

export default function linkpakete() {
    const t = useTranslations("disavow");
    const { customer, cart, updateCart } = useShared();

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<OT_PRODUCT>({} as OT_PRODUCT);

    const [loadingStripe, setLoadingStripe] = useState(false);

    const handleBuyClick = () => {
        setLoadingStripe(true);
    };

    const handleProductAdd = (ot_product_id: string) => {
        updateCart("ADD", [{ OT_PRODUCT_ID: ot_product_id }]);
    };

    const handleProductRemove = (ot_product_id: string) => {
        updateCart("REMOVE", [{ OT_PRODUCT_ID: ot_product_id }]);
    };

    const isInCart = (pkg: OT_PRODUCT) => {
        return cart.ITEMS?.some((i) => i.OT_PRODUCT_ID === pkg.ID);
    };

    // Handle the checkout process by creating a payment intent on the server and redirecting the user to Stripe checkout
    const handleCheckout = async () => {
        // Get the current page URL and remove any query parameters
        let prefixUrl = window.location.href.split("?")[0];

        let customerId = customer?.ID;

        // Construct an object with data to be sent to the server
        let data = {
            successUrl: `${prefixUrl}?payment=success&customer_id=${customerId}&is_disavow=true&session_id={CHECKOUT_SESSION_ID}`, // URL to redirect to on successful payment
            cancelUrl: `${prefixUrl}?payment=cancel&customer_id=${customerId}`, // URL to redirect to on cancelled payment
        };

        // Send a POST request to the server to create a payment intent, extract the session ID and public key from the response
        let { sessionId, publicKey, event } = (
            await Axios.post("/api/v2/disavow/checkout", data)
        ).data;

        // @ts-ignore
        gtag("event", "begin_checkout", event);

        setLoadingStripe(false);

        // Load the Stripe library and create a Stripe instance
        const stripe = await loadStripe(publicKey);

        // Redirect the user to the Stripe checkout page with the session ID
        await stripe?.redirectToCheckout({ sessionId });
    };

    const fetchDisavowDetails = async () => {
        let resp = await Axios.post("/api/v2/others/get-ot-product", {
            TYPE: "DISAVOW",
        });

        if (Array.isArray(resp.data)) {
            setData(resp.data?.[0] ?? {});
        } else {
            message.error(`${t(resp.data.message)}`);
        }

        setLoading(false);
    };

    useEffect(() => {
        if (loadingStripe) {
            handleCheckout();
        }
    }, [loadingStripe]);

    useEffect(() => {
        if (loading) {
            fetchDisavowDetails();
        }
    }, [loading]);

    if (!loading) {
        return (
            <div className="w-full h-[90vh] flex items-center justify-center">
                <Spin />
            </div>
        );
    }

    return (
        <>
            <BasicMeta title="Premium Content" />

            <div className="bg-white p-[32px] text-[#475467] rounded-[6px]">
                <div className="grid grid-cols-6 gap-[26px]">
                    <div className="mb-[32px] col-span-3">
                        <div className="text-[32px] leading-[41px] font-bold">
                            {t("hero_title_1")}
                            <br />
                            <span className="text-[#1A73E8]">{t("hero_title_2")}</span>
                        </div>
                        <div className="mt-[14px] text-14 leading-24">
                            {t("hero_desc_1")}
                            <br />
                            <br />
                            <span className="font-bold">{t("hero_desc_2_bold")}</span>
                            <br />
                            <br />
                            {t("hero_desc_3")}
                        </div>
                    </div>

                    <div className="mb-[32px] col-span-3 text-content rounded-[8px] bg-[#1A2742] text-white">
                        <div className="flex-1 w-full h-full relative">
                            <iframe
                                width={480}
                                height={270}
                                className="w-full rounded-[12px] absolute z-[2] top-[50%] translate-y-[-50%] left-0"
                                src="https://www.youtube.com/embed/0i2nqXlLXKE?autoplay=0&controls=1&modestbranding=1&rel=0"
                                title="YouTube video player"
                                frameBorder={0}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                            />
                        </div>
                    </div>

                    <div className="col-span-3 px-[24px] py-[32px] rounded-[4px] bg-[#F5F8FA]">
                        <div className="text-18 leading-22 font-semibold mb-[20px]">
                            {t("why_worth_title")}
                        </div>

                        <div className="text-14 leading-22">
                            {t("why_worth_desc_1")}
                            <br /><br />
                            <span className="font-bold">{t("why_worth_desc_2_bold")}</span>
                            <br /><br />
                            {t("why_worth_desc_3")}
                            <br /><br />
                            {t("why_worth_desc_4")}
                            <br /><br />
                            {t("why_worth_desc_5")}
                        </div>
                    </div>

                    <div className="col-span-3 py-[32px] rounded-[4px] bg-[#F5F8FA]">
                        <div className="flex justify-between items-center px-[32px] pb-[32px] ">
                            <div className="">
                                <div className="flex items-center gap-[8px]">
                                    <div className="text-18 font-semibold leading-22 capitalize">
                                        {data.NAME?.toLowerCase()}
                                    </div>
                                    <div className="text-12 font-medium leading-[16px] px-[8px] py-[1.6px] rounded-full text-center text-[#1A73E8] border-[0.8px] border-[#1A73E8] bg-[rgba(26,115,232,0.10)]">
                                        {t("Popular")}
                                    </div>
                                </div>
                                <div className="mt-[16px] text-[#718096] text-14 leading-22">
                                    {t("incl_file_desc")}
                                </div>
                            </div>

                            <div className="relative flex flex-col items-end lg:flex-row lg:gap-2.5">
                                <div className="flex items-end">
                                    <div className="text-[56px] font-semibold leading-[58px] text-[#369F17] tracking-[-1.28px]">
                                        {Math.round(data.PRICE * (1 - data.SALE / 100))}
                                    </div>
                                    <div className="text-14 mb-0.5 text-[#718096] font-medium leading-20">
                                        €
                                    </div>
                                </div>
                                <div className=" text-center text-[#2B456B] font-medium text-[24px] line-through ">
                                    {data.PRICE}€
                                </div>
                            </div>
                        </div>
                        <div className="p-[32px] border-y-[0.8px] border-[#E4E7EC]">
                            <div className="text-12 font-semibold leading-20">
                                {t("INFORMATION")}
                            </div>
                            <div className="text-14 text-[#718096] leading-20 mt-[8px]">
                                {t("processing_time")}
                            </div>

                            <div className="mt-[32px] grid grid-cols-1 lg:grid-cols-2 gap-x-[32px] gap-y-[16px]">
                                {[
                                    "feat_identification",
                                    "feat_assistance",
                                    "feat_removal",
                                    "feat_quick",
                                    "feat_delivery",
                                ].map((text, i) => (
                                    <div
                                        key={i}
                                        className="col-span-1 flex items-center gap-[12px]"
                                    >
                                        <CheckIcon5 className="w-[20px] h-[20px] min-w-[20px]" />
                                        <div className="text-14 leading-22 text-[#718096]">
                                            {t(text)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="p-[32px]">
                            <Button
                                block
                                loading={loadingStripe}
                                $color="#3D50EA"
                                type="primary"
                                className="h-[44px] px-[18px] rounded-[4px] text-14 font-semibold !shadow-none"
                                onClick={() => handleBuyClick()}
                            >
                                {t("Buy now!")}
                            </Button>

                            <Button
                                block
                                type={isInCart(data) ? "text" : "default"}
                                size="large"
                                $color="#fff"
                                className={clsx(
                                    "border-0 font-semibold mt-[14px] text-primaryimportant]",
                                    {
                                        "!bg-[#fff] !cursor-default": isInCart(data),
                                    }
                                )}
                                onClick={() => {
                                    if (isInCart(data)) return;
                                    handleProductAdd(data.ID);
                                }}
                            >
                                {isInCart(data) ? (
                                    <div className="flex items-center justify-center">
                                        <Button
                                            type="text"
                                            onClick={() => handleProductRemove(data.ID)}
                                            className="flex items-center justify-center"
                                        >
                                            <MinusIcon className="h-5 w-5" />
                                        </Button>
                                        <span
                                            style={{
                                                margin: "0 8px",
                                                minWidth: "2rem",
                                                textAlign: "center",
                                            }}
                                        >
                                            {
                                                cart.ITEMS?.filter((i) => i.OT_PRODUCT_ID == data.ID)
                                                    ?.length
                                            }
                                        </span>
                                        <Button
                                            type="text"
                                            onClick={() => handleProductAdd(data.ID)}
                                            className="flex items-center justify-center"
                                        >
                                            <PlusIcon className="h-5 w-5" />
                                        </Button>
                                    </div>
                                ) : (
                                    <>{t("Add To Basket")}</>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white mt-[46px] p-[32px] text-[#475467] rounded-[6px]">
                <div className="text-[#475467] font-semibold text-[36px] leading-[44px] tracking-[-0.72px]">
                    {t("How it works")}:
                </div>

                <div className="mt-[22px] grid grid-cols-6 gap-[22px]">
                    <div className="col-span-2 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
                        <div className="text-[48px] leading-[48px] font-semibold text-[#475467]">
                            01
                        </div>
                        <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
                            {t("Booking")}
                        </div>
                        <div className="text-14 leading-[22px] font-normal text-[#475467]">
                            {t("step_booking_desc")}
                        </div>
                    </div>

                    <div className="col-span-2 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
                        <div className="text-[48px] leading-[48px] font-semibold text-[#475467]">
                            02
                        </div>
                        <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
                            Analyse
                        </div>
                        <div className="text-14 leading-[22px] font-normal text-[#475467]">
                            {t("step_analyse_desc")}
                        </div>
                    </div>

                    <div className="col-span-2 px-[24px] py-[40px] bg-[#F5F8FA] rounded-[8px]">
                        <div className="text-[48px] leading-[48px] font-semibold text-[#475467]">
                            03
                        </div>
                        <div className="mt-[12px] mb-[8px] text-[20px] leading-[28px] font-bold text-[#1A73E8]">
                            {t("Disavow & instructions")}
                        </div>
                        <div className="text-14 leading-[22px] font-normal text-[#475467]">
                            {t("step_disavow_desc")}
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white mt-[46px] p-[32px] text-[#475467] rounded-[6px]">
                <div className="text-[#475467] font-semibold text-[36px] leading-[44px] tracking-[-0.72px]">
                    FAQs
                </div>
                <div className="w-2/3 mt-[20px] text-16 leading-[30px] font-normal text-[#6D758F]">
                    {t("faq_intro")}{" "}
                    <span
                        id="launch-chat"
                        className="text-[#1A73E8] hover:opacity-60 cursor-pointer underline underline-offset-4"
                    >
                        {t("Chat with our support team now")}
                    </span>
                </div>

                <div className="my-[48px] grid grid-cols-6 gap-x-[32px] gap-y-[64px]">
                    {DisavowFaqs.map((faq, index) => (
                        <div key={index} className="col-span-2">
                            <div className="text-16 leading-[28px] font-semibold text-[#475467]">
                                {t(faq.question)}
                            </div>
                            <div className="text-14 leading-[24px] font-normal text-[#475467]">
                                {t(faq.answer)}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="rounded-[4px] bg-[#F5F8FA] p-[32px] flex items-center justify-between">
                    <div className="w-2/3">
                        <div className="text-20 leading-[30px] font-semibold text-[#475467]">
                            {t("Still have questions?")}
                        </div>
                        <div className="mt-[8px] text-16 leading-[28px] font-normal text-[#475467]">
                            {t("call_desc")}
                        </div>
                    </div>

                    <Button
                        target="_blank"
                        id="launch-chat"
                        $color="#3D50EA"
                        type="primary"
                        className="h-[48px] w-[230px] px-[18px] rounded-[4px] text-14 font-semibold !shadow-none"
                    >
                        {t("Book a consultation!")}
                    </Button>
                </div>
            </div>
        </>
    );
}
