"use client";

import { App } from "antd";
import { useTranslations } from "next-intl";
import { useMessage } from "@/hooks/useMessage";
import { PlusOutlined } from "@ant-design/icons";
import { useEffect, useRef, useState } from "react";

import Axios from "@/utils/axios";
import Button from "@/components/Customized/Button";
import FAQsList from "@/components/Others/FAQsList";
import Spinner from "@/components/Customized/Spinner";
import FAQsFilters from "@/components/Others/FAQsFilters";
import Pagination from "@/components/Customized/Pagination";

import AddEditFAQModal, {
  IFAQ,
} from "@/components/Modals/Others/AddEditFAQModal";
import PlayFAQVideoModal from "@/components/Modals/Others/PlayFAQVideoModal";

export default function AdminFAQsPage() {
  const { modal } = App.useApp();
  const t = useTranslations("faq");
  const message = useMessage();

  const isFilterChanged = useRef(false);
  const searchDebounceRef = useRef<NodeJS.Timeout | null>(null);

  const [faqs, setFaqs] = useState<IFAQ[]>(fakeFAQs || []);
  const [loading, setLoading] = useState(true);

  const [addEditModal, setAddEditModal] = useState(false);
  const [selectedFAQ, setSelectedFAQ] = useState<IFAQ | undefined>();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<any[]>([]);

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | undefined>();

  const [pageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [count, setCount] = useState(0);

  const toggleAddEditModal = () => setAddEditModal((p) => !p);

  const fetchInitialData = async () => {
    try {
      setLoading(true);

      let data = [...fakeFAQs];

      /* -------------------- SEARCH FILTER -------------------- */
      if (search.trim()) {
        const searchLower = search.toLowerCase();

        data = data.filter(
          (faq) =>
            faq.TITLE.toLowerCase().includes(searchLower) ||
            faq.CONTENT.toLowerCase().includes(searchLower)
        );
      }

      /* -------------------- CATEGORY FILTER -------------------- */
      if (filters.length) {
        const categoryFilter = filters.find((f) => f.col === "CATEGORY");

        if (categoryFilter?.search) {
          const allowedCategories = categoryFilter.search
            .split("|")
            .map((c) => c.replace(/'/g, "").trim());

          data = data.filter((faq) => allowedCategories.includes(faq.CATEGORY));
        }
      }

      /* -------------------- PAGINATION (OPTIONAL) -------------------- */
      const start = (page - 1) * pageSize;
      const end = start + pageSize;

      setCount(data.length);
      setPageCount(Math.ceil(data.length / pageSize));
      setFaqs(data.slice(start, end));
    } catch (err: any) {
      message.error(err?.message ?? t("somethingWentWrong"));
    } finally {
      setLoading(false);
    }
  };

  const handleFAQSuccess = (faq: IFAQ, isEdit: boolean) => {
    setFaqs((prev) =>
      isEdit ? prev.map((f) => (f.ID === faq.ID ? faq : f)) : [faq, ...prev]
    );
  };

  /* -------------------- SEARCH + FILTER EFFECT -------------------- */
  useEffect(() => {
    isFilterChanged.current = true;
    setPage(1);

    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    searchDebounceRef.current = setTimeout(() => {
      fetchInitialData();
    }, 400);

    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filters]);

  /* -------------------- PAGINATION EFFECT -------------------- */
  useEffect(() => {
    if (isFilterChanged.current && page !== 1) return;
    fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  /* -------------------- VIDEO -------------------- */
  const handlePlayVideo = (faq: IFAQ) => {
    if (!faq.VIDEO_URL) {
      message.info(t("noVideoAvailable"));
      return;
    }
    setActiveVideoUrl(faq.VIDEO_URL);
    setVideoModalOpen(true);
  };

  /* -------------------- DELETE -------------------- */
  const handleDeleteFAQ = (faq: IFAQ) => {
    modal.confirm({
      title: t("deleteConfirmTitle"),
      content: t("deleteConfirmDesc"),
      centered: true,
      okType: "danger",
      okText: t("delete"),
      cancelText: t("cancel"),
      onOk: async () => {
        try {
          // await Axios.post("/api/admin/faqs/delete", { ID: faq.ID });

          setFaqs((prev) => prev.filter((f) => f.ID !== faq.ID));
          message.success(t("faqDeletedSuccess"));
        } catch (err: any) {
          message.error(
            err?.response?.data?.message ?? t("somethingWentWrong")
          );
        }
      },
    });
  };

  return (
    <>
      {/* Add / Edit */}
      {addEditModal && (
        <AddEditFAQModal
          open={addEditModal}
          faq={selectedFAQ}
          onCancel={() => {
            setSelectedFAQ(undefined);
            toggleAddEditModal();
          }}
          onSuccess={handleFAQSuccess}
        />
      )}

      {/* Video */}
      {videoModalOpen && (
        <PlayFAQVideoModal
          open={videoModalOpen}
          videoUrl={activeVideoUrl}
          onCancel={() => {
            setVideoModalOpen(false);
            setActiveVideoUrl(undefined);
          }}
        />
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="text-content text-22 font-medium leading-[38px]">
          {t("title")}
        </div>
        <Button
          icon={<PlusOutlined className="stroke-content w-5" />}
          className="!h-[40px]"
          onClick={() => {
            setSelectedFAQ(undefined);
            toggleAddEditModal();
          }}
        >
          {t("addFaq")}
        </Button>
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
            onEdit={(faq) => {
              setSelectedFAQ(faq);
              toggleAddEditModal();
            }}
            onDelete={handleDeleteFAQ}
            onPlayVideo={handlePlayVideo}
          />
        )}

        {/* Pagination (ready when API is wired) */}
        
        <div className="px-6 pt-6 pb-2 flex justify-between items-center">
          <span>
            {count < pageSize ? count : pageSize} {t("of")} {count}
          </span>
          <Pagination
            activePage={page}
            maxPages={pageCount}
            onPageChange={(val) => {
              isFilterChanged.current = false;
              setPage(val);
            }}
          />
        </div>
       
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
