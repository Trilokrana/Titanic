"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import Spinner from "@/components/Customized/Spinner";
import FAQsList from "@/components/Others/ResourceList.tsx";
import FAQsFilters from "@/components/Others/ResourceHubFilters";
import PlayVideoModal from "@/components/Modals/Others/PlayVideoModal";
import { useMessage } from "@/hooks/useMessage";
import { IFAQ } from "@/components/Modals/Others/AddEditResourceModal";

export default function FAQsPage() {
  const t = useTranslations("faq");
  const message = useMessage();

  const searchDebounceRef = useRef<NodeJS.Timeout | null>(null);

  const [faqs, setFaqs] = useState<IFAQ[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<any[]>([]);

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | undefined>();

  /* -------------------- FETCH + FILTER -------------------- */
  const fetchFAQs = async () => {
    try {
      setLoading(true);

      let data = [...fakeFAQs];

      /* Search */
      if (search.trim()) {
        const s = search.toLowerCase();
        data = data.filter(
          (faq) =>
            faq.TITLE.toLowerCase().includes(s) ||
            faq.CONTENT.toLowerCase().includes(s)
        );
      }

      /* Category filter */
      if (filters.length) {
        const categoryFilter = filters.find((f) => f.col === "CATEGORY");
        if (categoryFilter?.search) {
          const allowed = categoryFilter.search
            .split("|")
            .map((c: string) => c.replace(/'/g, "").trim());

          data = data.filter((faq) => allowed.includes(faq.CATEGORY));
        }
      }

      setFaqs(data);
    } catch (err: any) {
      message.error(err?.message ?? t("somethingWentWrong"));
    } finally {
      setLoading(false);
    }
  };

  /* -------------------- DEBOUNCED SEARCH -------------------- */
  useEffect(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    searchDebounceRef.current = setTimeout(() => {
      fetchFAQs();
    }, 400);

    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filters]);

  /* -------------------- VIDEO -------------------- */
  const handlePlayVideo = (faq: IFAQ) => {
    if (!faq.VIDEO_URL) {
      message.info(t("noVideoAvailable"));
      return;
    }
    setActiveVideoUrl(faq.VIDEO_URL);
    setVideoModalOpen(true);
  };

  return (
    <>
      {/* Video Modal */}
      {videoModalOpen && (
        <PlayVideoModal
          open={videoModalOpen}
          videoUrl={activeVideoUrl}
          onCancel={() => {
            setVideoModalOpen(false);
            setActiveVideoUrl(undefined);
          }}
        />
      )}

      {/* Header */}
      <div className="text-content text-22 font-medium leading-[38px]">
        {t("title")}
      </div>

      <div className="border-[#DEE8F4] bg-white rounded-lg pb-5 mt-5">
        {/* Filters */}
        <FAQsFilters onSearch={setSearch} onCategoryChange={setFilters} />

        {/* Content */}
        {loading ? (
          <div className="h-[200px] flex justify-center items-center">
            <Spinner />
          </div>
        ) : faqs.length === 0 ? (
          <div className="py-10 text-center text-content opacity-60">
            {t("emptyState")}
          </div>
        ) : (
          <FAQsList
            faqs={faqs}
            onEdit={() => {}}
            onDelete={() => {}}
            onPlayVideo={handlePlayVideo}
          />
        )}
      </div>
    </>
  );
}

export const fakeFAQs: IFAQ[] = [
  {
    ID: 1,
    TITLE: "How do I reset my password?",
    CATEGORY: "Account",
    CONTENT:
      "To reset your password, go to the login page and click 'Forgot Password'. Enter your email address and follow the instructions sent to your inbox. Make sure to check your spam folder if you don't see the email within 5 minutes.",
    VIDEO_URL:
      "https://stream.mux.com/maVbJv2GSYNRgS02kPXOOGdJMWGU1mkA019ZUjYE7VU7k",
  },
  {
    ID: 2,
    TITLE: "What payment methods do you accept?",
    CATEGORY: "Billing",
    CONTENT:
      "We accept all major credit cards (Visa, MasterCard, American Express), PayPal, and bank transfers. All transactions are secured with 256-bit SSL encryption for your safety.",
    VIDEO_URL: "https://example.com/videos/payment-methods.mp4",
  },
  {
    ID: 3,
    TITLE: "How do I cancel my subscription?",
    CATEGORY: "Billing",
    CONTENT:
      "You can cancel your subscription anytime from your account settings. Go to Billing > Subscriptions and click 'Cancel Subscription'. Your access will continue until the end of your current billing period.",
    VIDEO_URL: "", // No video for this one
  },
  {
    ID: 4,
    TITLE: "Is there a free trial available?",
    CATEGORY: "Pricing",
    CONTENT:
      "Yes, we offer a 14-day free trial with full access to all features. No credit card is required to start the trial. After 14 days, you can choose to upgrade to a paid plan or your account will be downgraded to the free tier.",
    VIDEO_URL: "https://example.com/videos/free-trial.mp4",
  },
  {
    ID: 5,
    TITLE: "How do I contact customer support?",
    CATEGORY: "Support",
    CONTENT:
      "You can contact our support team through the help center, email at support@example.com, or live chat during business hours (9 AM - 6 PM EST). Response time is typically within 2 hours for email and instantly for live chat.",
    VIDEO_URL: "", // No video for this one
  },
  {
    ID: 6,
    TITLE: "What are your business hours?",
    CATEGORY: "General",
    CONTENT:
      "Our customer support is available Monday through Friday from 9:00 AM to 6:00 PM EST. For urgent issues outside these hours, please submit a ticket and we'll respond as soon as possible.",
    VIDEO_URL: "https://example.com/videos/business-hours.mp4",
  },
  {
    ID: 7,
    TITLE: "Can I upgrade or downgrade my plan?",
    CATEGORY: "Pricing",
    CONTENT:
      "Yes, you can change your plan at any time from your account dashboard. When upgrading, you'll get immediate access to new features. When downgrading, the changes take effect at your next billing cycle.",
    VIDEO_URL: "", // No video for this one
  },
  {
    ID: 8,
    TITLE: "How do I export my data?",
    CATEGORY: "Data",
    CONTENT:
      "To export your data, go to Settings > Data Management > Export. You can choose between CSV, Excel, or JSON formats. The export process may take a few minutes depending on the amount of data.",
    VIDEO_URL: "https://example.com/videos/export-data.mp4",
  },
  {
    ID: 9,
    TITLE: "Is my data secure?",
    CATEGORY: "Security",
    CONTENT:
      "We use industry-standard encryption (AES-256) for data at rest and TLS 1.3 for data in transit. Regular security audits, penetration testing, and compliance with GDPR and CCPA ensure your data remains protected.",
    VIDEO_URL: "", // No video for this one
  },
  {
    ID: 10,
    TITLE: "How do I invite team members?",
    CATEGORY: "Collaboration",
    CONTENT:
      "Team owners and admins can invite members by going to Team Settings > Members > Invite. Enter the email addresses and assign roles. Invited members will receive an email with setup instructions.",
    VIDEO_URL: "https://example.com/videos/invite-members.mp4",
  },
  {
    ID: 11,
    TITLE: "What is your refund policy?",
    CATEGORY: "Billing",
    CONTENT:
      "We offer a 30-day money-back guarantee for annual subscriptions. Monthly subscriptions can be canceled anytime without further charges. Refund requests can be submitted through our billing portal.",
    VIDEO_URL: "", // No video for this one
  },
  {
    ID: 12,
    TITLE: "How do I set up two-factor authentication?",
    CATEGORY: "Security",
    CONTENT:
      "Go to Account Settings > Security > Two-Factor Authentication. Choose between SMS, authenticator app, or hardware key. We recommend using an authenticator app like Google Authenticator for better security.",
    VIDEO_URL: "https://example.com/videos/2fa-setup.mp4",
  },
  {
    ID: 13,
    TITLE: "Can I use the service on mobile?",
    CATEGORY: "Mobile",
    CONTENT:
      "Yes, we have native iOS and Android apps available in their respective app stores. Our web interface is also fully responsive and works on any modern mobile browser.",
    VIDEO_URL: "", // No video for this one
  },
  {
    ID: 14,
    TITLE: "How do I change my email address?",
    CATEGORY: "Account",
    CONTENT:
      "To change your email address, go to Account Settings > Profile. Enter your new email address and verify it through the confirmation email sent to the new address. You'll need access to both old and new email accounts during this process.",
    VIDEO_URL: "https://example.com/videos/change-email.mp4",
  },
  {
    ID: 15,
    TITLE: "What browsers are supported?",
    CATEGORY: "Technical",
    CONTENT:
      "We support the latest versions of Chrome, Firefox, Safari, and Edge. JavaScript must be enabled. For optimal performance, we recommend keeping your browser updated to the latest version.",
    VIDEO_URL: "", // No video for this one
  },
  {
    ID: 16,
    TITLE: "How do I create a report?",
    CATEGORY: "Analytics",
    CONTENT:
      "Navigate to Analytics > Reports > Create New Report. Select your data sources, choose visualization types, set filters, and schedule if needed. Reports can be exported or shared with team members.",
    VIDEO_URL: "https://example.com/videos/create-report.mp4",
  },
  {
    ID: 17,
    TITLE: "Do you offer enterprise plans?",
    CATEGORY: "Enterprise",
    CONTENT:
      "Yes, we offer custom enterprise plans with advanced features, dedicated support, SLA guarantees, and custom integrations. Contact our sales team at sales@example.com for a personalized demo and pricing.",
    VIDEO_URL: "", // No video for this one
  },
  {
    ID: 18,
    TITLE: "How do I integrate with other tools?",
    CATEGORY: "Integrations",
    CONTENT:
      "We offer native integrations with popular tools through our API and pre-built connectors. Go to Settings > Integrations to browse available options. Custom integrations can be developed using our REST API.",
    VIDEO_URL: "https://example.com/videos/integrations.mp4",
  },
  {
    ID: 19,
    TITLE: "What's your uptime guarantee?",
    CATEGORY: "Service",
    CONTENT:
      "We guarantee 99.9% uptime for all paid plans. Real-time status updates are available on our status page. If we fall below this guarantee, you may be eligible for service credits as per our SLA.",
    VIDEO_URL: "", // No video for this one
  },
  {
    ID: 20,
    TITLE: "How do I delete my account?",
    CATEGORY: "Account",
    CONTENT:
      "Account deletion can be initiated from Settings > Account > Delete Account. Please note this action is irreversible and will permanently delete all your data. Consider exporting your data before proceeding.",
    VIDEO_URL: "https://example.com/videos/delete-account.mp4",
  },
];
