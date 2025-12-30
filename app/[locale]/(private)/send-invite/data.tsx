'use client'
import FooterText from "@/components/Customized/FooterTextDark";
import PageLayout from "@/components/Layout/Others/PageLayout";
import BasicMeta from "@/components/Others/BasicMeta";
import { nonWorkDomainsRegex } from "@/data/non-work-mails";
import { useRouter } from "@/i18n/routing";
import Axios from "@/utils/axios";
import Spinner from "@/components/Customized/Spinner";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useMessage } from "@/hooks/useMessage";

interface UtmParameters {
    UTM_SOURCE?: string;
    UTM_MEDIUM?: string;
    UTM_CAMPAIGN?: string;
    UTM_TERM?: string;
    UTM_CONTENT?: string;
}

const validUtmKeys = {
    utm_source: "UTM_SOURCE",
    utm_medium: "UTM_MEDIUM",
    utm_campaign: "UTM_CAMPAIGN",
    utm_term: "UTM_TERM",
    utm_content: "UTM_CONTENT",
};

const parseUtmParameters = (utmString: string): UtmParameters => {
    let parsed: Record<string, any>;
    try {
        parsed = JSON.parse(decodeURIComponent(utmString));
    } catch (error) {
        console.error("Failed to parse UTM parameters:", error);
        return {};
    }

    const result: UtmParameters = {};
    for (const [key, value] of Object.entries(parsed)) {
        if (
            // @ts-ignore
            validUtmKeys[key] &&
            typeof value === "string" &&
            value.trim().length > 0
        ) {
            // @ts-ignore
            result[validUtmKeys[key as keyof typeof validUtmKeys]] = value.trim();
        }
    }

    return result;
};

export default function SendInvite() {
    const t = useTranslations("Send-Invite");
    const router = useRouter();
    const lang = useLocale();
    const searchParams = useSearchParams();
  const message = useMessage();

    const email = searchParams.get("email") ?? "";
    const utmParameters = searchParams.get("utm-parameters") ?? "";
    const [sending, setSending] = useState(false);
    const [sentInvite, setSentInvite] = useState(false);

    useEffect(() => {
        if (sending) {
            let utmData = parseUtmParameters(utmParameters);

            (async () => {
                let res = await Axios.post(
                    `/api/send-invite?email=${email}&lang=${lang}`,
                    {
                        utmData,
                    }
                );
                setSending(false);
                setSentInvite(true);
                if (!!res.data?.id) {
                    router.replace("/registered");
                } else if (res.data?.code === "email_exists") {
                    message.info(
                        `${t(
                            "A user with this email address has already been registered!"
                        )}`
                    );
                    router.replace("/sign-in");
                } else {
                    message.error("Something went wrong!");
                }
            })();
        }
    }, [sending, email, lang, router, t, utmParameters]);

    useEffect(() => {
        if (!!email && !sentInvite) {
            if (nonWorkDomainsRegex.test(email)) {
                router.replace(
                    "/register?errorType=non_work_email#error_description=Please+use+a+work+email!"
                );
            } else if (email.length) {
                setSending(true);
            }
        }
    }, [email, router, sentInvite]);

    return (
        <PageLayout hideMenu>
            <BasicMeta title="Send Invite" />

            <div className="w-full h-[calc(100vh-65px)] flex flex-col items-center justify-evenly">
                <div className="w-[450px] p-10 bg-white rounded-md shadow">
                    <div className="flex flex-col items-center justify-center">
                        <Spinner size={48} />
                        <div className="mt-6 text-[28px] text-center font-semibold">
                            {t("Your account is being prepared")}
                        </div>
                        <div className="text-16 mt-2 text-center">
                            {t("We process your entry and prepare your account")}
                            <br />
                            <br />
                            {t("Do you have any questions")}{" "}
                            <Link
                                href="mailto:support@linkbroker.de"
                                className="inline text-blue-500"
                            >
                                {t("We are here for you")}
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="text-14">
                    <FooterText />
                </div>
            </div>
        </PageLayout>
    );
}
