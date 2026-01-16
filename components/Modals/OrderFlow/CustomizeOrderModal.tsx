import {
  AiBadgeIcon,
  AiGenerateIcon,
  ArrowSquareRightIcon,
  OrdersColorfulIcon,
  QuestionMarkCircleIcon,
  StarsIcon2,
  XIcon,
} from "@/components/Icons";
import { CustomizeOrderSchema } from "@/schema/order";
import { IOrderDetails } from "@/types/order";
import Axios from "@/utils/axios";
import supabase from "@/utils/supabase";
import { cn } from "@/utils/cn";
import { Checkbox } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import Datepicker from "react-tailwindcss-datepicker";
import styled from "styled-components";
import FormButton from "../../Customized/FormButton";

import {
  Popover,
  Spin,
  Tag,
  Tooltip,
  Upload,
  UploadFile,
  UploadProps,
} from "antd";
import { endOfWeek, startOfWeek } from "date-fns";
import moment from "moment";
import DrawerModal from "../Others/DrawerModal";
import Show from "@/components/Others/Show";
import { ArrowRightCircleIcon } from "@heroicons/react/20/solid";
import { LoadingOutlined } from "@ant-design/icons";
import Button from "@/components/Customized/Button";
import { useMessage } from "@/hooks/useMessage";
const { Dragger } = Upload;

const CustomDragger = styled(Dragger)`
  & .ant-upload {
    border: none !important;
    background: none !important;
  }
`;

interface CustomizeOrderModalProps {
  show: boolean;
  onClose: () => void;
  order: IOrderDetails;
  onCustomizeComplete: (updatedOrder: IOrderDetails) => void;
}

const defaultValue = new Date();

const TOPIC_CONTENT = () => {
  const t = useTranslations("CustomizeOrder");
  const lang = useLocale();

  const topics = [
    {
      title: t("coTopic1Title"),
      description: t("coTopic1Description"),
    },
    {
      title: t("coTopic2Title"),
      description: t("coTopic2Description"),
    },
    {
      title: t("coTopic3Title"),
      description: t("coTopic3Description"),
    },
    {
      title: t("coTopic4Title"),
      description: t("coTopic4Description"),
    },
    {
      title: t("coTopic5Title"),
      description: t("coTopic5Description"),
    },
  ];
  return (
    <div className="max-w-[320px] space-y-3">
      {topics.map((item, index) => (
        <div key={index}>
          <div className="font-medium text-gray-900">
            {index + 1}. {item.title}
          </div>
          <div className="text-sm text-gray-700">{item.description}</div>
        </div>
      ))}
    </div>
  );
};

const ANCHOR_TEXT_CONTENT = () => {
  const t = useTranslations("CustomizeOrder");

  const tips = [
    {
      label: t("coAnchorNaturalnessLabel"),
      text: t("coAnchorNaturalnessText"),
    },
    {
      label: t("coAnchorContextLabel"),
      text: t("coAnchorContextText"),
    },
    {
      label: t("coAnchorRelevanceLabel"),
      text: t("coAnchorRelevanceText"),
    },
    {
      label: t("coAnchorVariationLabel"),
      text: t("coAnchorVariationText"),
    },
    {
      label: t("coAnchorBalanceLabel"),
      text: t("coAnchorBalanceText"),
    },
    {
      label: t("coAnchorBrandMentionsLabel"),
      text: t("coAnchorBrandMentionsText"),
    },
  ];

  return (
    <div className="max-w-[320px] space-y-3">
      {tips.map((tip, index) => (
        <div key={index}>
          <div className="text-sm text-gray-800">
            <span className="mr-1 font-semibold">{index + 1}.</span>
            <strong>{tip.label}</strong> {tip.text}
          </div>
        </div>
      ))}
    </div>
  );
};

export default function CustomizeOrderModal({
  order,
  onCustomizeComplete,
  ...props
}: CustomizeOrderModalProps) {
  const t = useTranslations("CustomizeOrder");
  const lang = useLocale();

  const [autoAnchorText, setAutoAnchorText] = useState(false);
  const [previousAnkerVal, setPreviousAnkerVal] = useState("");
  const [uploadTextContent, setUploadTextContent] = useState(false);
  const [chooseDueOn, setChooseDueOn] = useState(false);
  const [files, setFiles] = useState<UploadFile[]>([] as UploadFile[]);
  const [value, setValue] = useState<any>(null);
  const [isGeneratingTopic, setIsGeneratingTopic] = useState(false);
  const [isGeneratingAnchorText, setIsGeneratingAnchorText] = useState(false);
  const [isActiveAiTopicInput, setIsActiveAiTopicInput] = useState(false);
  const [isActiveAiAnchorInput, setIsActiveAiAnchorInput] = useState(false);
  const [aiTopics, setAiTopics] = useState([]);
  const [aiAnchorTexts, setAiAnchorTexts] = useState([]);
  const [aiTopicKeyword, setAiTopicKeyword] = useState("");
  const [aiAnchorKeyword, setAiAnchorKeyword] = useState("");
  const message = useMessage();

  const UploadInputProps = (callback: (v: any) => void) => {
    let props: UploadProps = {
      name: "FILES",
      multiple: true,
      accept: ".doc,.pdf,.png,.jpg",
      // @ts-ignore
      customRequest: ({ onSuccess }) => onSuccess("ok"),
      onChange(info) {
        const { status } = info.file;
        if (status === "done") {
          // @ts-ignore
          setFiles(info.fileList);
          callback(info.fileList);
        }
      },
      onDrop(e) {
        // @ts-ignore
        setFiles(e.dataTransfer.files);
        callback(e.dataTransfer.files);
      },
      onRemove(e) {
        setFiles((curr) => {
          curr = curr.filter((i) => i.uid !== e.uid);
          callback(curr.length ? curr : null);
          return [...curr];
        });
      },
    };
    return props;
  };

  // AI Topic Generation
  const generateTopic = async (target: string) => {
    const publisher = order?.PRODUCT;
    const orderId = order?.ID;

    if (!!!publisher || !!!target || !!!aiTopicKeyword) {
      return message.error(t("pleaseEnterTargetLinkAndKeyword"));
    }

    try {
      setIsGeneratingTopic(true);
      const { data } = await Axios.post(`/api/ai/generate-anchor-topic`, {
        publisher,
        target,
        keyword: aiTopicKeyword,
        type: "topic",
        orderId,
      });
      setAiTopics(data?.data);
    } catch (error) {
      message.error(t("AI is unable to generate the topics!"));
    } finally {
      setIsGeneratingTopic(false);
      setIsActiveAiTopicInput(false);
    }
  };

  const generateAnchor = async (target: string) => {
    const publisher = order?.PRODUCT;
    const orderId = order?.ID;

    if (!!!publisher || !!!target || !!!aiAnchorKeyword) {
      return message.error(t("pleaseEnterTargetLinkAndKeyword"));
    }

    try {
      setIsGeneratingAnchorText(true);
      const { data } = await Axios.post(`/api/ai/generate-anchor-topic`, {
        publisher,
        target,
        keyword: aiAnchorKeyword,
        type: "anchor",
        orderId,
      });
      setAiAnchorTexts(data?.data);
    } catch (error) {
      message.error(t("AI is unable to generate the anchor text!"));
    } finally {
      setIsGeneratingAnchorText(false);
      setIsActiveAiAnchorInput(false);
    }
  };

  const handleValueChange = (newValue: any, callback: (v: string) => void) => {
    let localDate = new Date(newValue.startDate);
    const startDate = startOfWeek(localDate, { weekStartsOn: 0 });
    const endDate = endOfWeek(localDate, { weekStartsOn: 0 });

    // Format the date properly
    const formattedStartDate = `${new Date(startDate).getDate().toString().padStart(2, "0")}`;
    const formattedEndDate = `${new Date(endDate).getDate().toString().padStart(2, "0")}`;
    const formattedMonth = (new Date(endDate).getMonth() + 1)
      .toString()
      .padStart(2, "0"); // Adding +1 here
    const formattedYear = new Date(endDate).getFullYear().toString();

    // Pass the properly formatted string to the callback
    callback(
      `${formattedStartDate}.-${formattedEndDate}.${formattedMonth}.${formattedYear}`
    );

    setValue({ startDate, endDate });
  };

  const handleUploadFiles = async () => {
    let publicUrls: string[] = [];

    if (files.length) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]?.originFileObj;

        if (!!file) {
          let extenstion = file.name.split(".").reverse()[0];

          const { data, error } = await supabase.storage
            .from("orders")
            // @ts-ignore
            .upload(`contents/${order.ID}-${i + 1}.${extenstion}`, file, {
              cacheControl: "3600",
              upsert: true,
            });

          if (!!error) {
            console.log(error);
            message.error(`${t("uploadFailed")}`);
            break;
          }

          let publicUrl = supabase.storage
            .from("orders")
            .getPublicUrl(data.path);

          publicUrls.push(publicUrl.data.publicUrl);
        }
      }

      message.success(`${t("filesUploaded")}`);
    }

    return publicUrls;
  };

  const handleSubmit = async (
    {
      A_DDITIONAL_INFORMATION,
      ANCHOR_TEXT,
      UPLOAD_FILE,
      TARGET_LINK,
      ...values
    }: any,
    { resetForm }: any
  ) => {
    let FILES = await handleUploadFiles();

    let dataToSend = {
      lang,
      ID: order.ID,
      ...values,
      TARGET_LINK: TARGET_LINK?.trim(),
      STATUS: "CUSTOMIZED",
      FILES,
    };

    if (ANCHOR_TEXT !== t("Let linkbroker choose anchor text")) {
      dataToSend.ANCHOR_TEXT = ANCHOR_TEXT;
    }

    if (A_DDITIONAL_INFORMATION?.length) {
      dataToSend.ADDITIONAL_INFORMATION = A_DDITIONAL_INFORMATION;
    }

    let respOrder = await Axios.post(
      "/api/v2/orders/customize",
      dataToSend
    ).then((res) => res.data);

    if (!!!respOrder?.ID) {
      return message.error(t("somethingWrong"));
    } else {
      resetForm();
      onCustomizeComplete(respOrder);
      message.success(`${t("orderCustomized")}`);
      setValue(null);
      setUploadTextContent(false);
      setChooseDueOn(true);
    }
  };

  return (
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="relative flex h-full w-full max-w-[695px] flex-col overflow-y-auto rounded-md bg-white px-10 py-8 pb-10">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-10 w-10" />

          <div className="text-content ml-5 flex-1 font-semibold">
            <div className="text-20 leading-[30px]">{t("Customize Order")}</div>
          </div>

          <button
            onClick={props.onClose}
            className="text-content text-16 bg-secondary flex h-8 w-8 items-center justify-center rounded-md font-medium hover:opacity-70"
          >
            <XIcon className="text-primary h-4 w-4" />
          </button>
        </header>

        <hr className="border-outline-2 mt-6 h-px" />

        <Formik
          initialValues={{
            TARGET_LINK: "",
            ANCHOR_TEXT: "",
            ARTICLE_HEADLINE: "",
            DUE_ON: "today",
            A_DDITIONAL_INFORMATION: "",
            UPLOAD_FILE: false,
            FILES: null,
          }}
          validationSchema={CustomizeOrderSchema}
          onSubmit={handleSubmit}
          validateOnBlur={false}
          validateOnChange={false}
        >
          {({ values, isSubmitting, setFieldValue }) => (
            <Form>
              <div>
                <div className="text-14 mt-5 leading-20 font-medium text-gray-700">
                  {t("textCreation")}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-5">
                  <div
                    onClick={() => {
                      setUploadTextContent(false);
                      setFieldValue("UPLOAD_FILE", false);
                    }}
                    className={cn(
                      "flex h-11 cursor-pointer items-center justify-between rounded-md border border-gray-200 px-4 text-[13px] text-[#667085] transition-all",
                      {
                        "opacity-60": uploadTextContent,
                        "bg-secondary col-span-2 border-0":
                          order.EXTENDED_CONTENT,
                      }
                    )}
                  >
                    <span>
                      {t(
                        order.EXTENDED_CONTENT
                          ? "extendedText"
                          : "Free content (700 words)"
                      )}
                    </span>
                    <Checkbox
                      disabled={order.EXTENDED_CONTENT}
                      checked={!uploadTextContent}
                      onChange={() => {
                        setUploadTextContent(false);
                        setFieldValue("UPLOAD_FILE", false);
                      }}
                      className="bg-white !h-[14px] !w-[14px] !rounded !border !border-gray-300 focus:!ring-0 focus:!ring-offset-0 !text-primary"
                    />
                  </div>
                  {order.EXTENDED_CONTENT !== true && (
                    <div
                      onClick={() => {
                        setUploadTextContent(true);
                        setFieldValue("UPLOAD_FILE", true);
                      }}
                      className={cn(
                        "flex h-11 cursor-pointer items-center justify-between rounded-md border border-gray-200 px-4 text-[13px] text-[#667085] transition-all",
                        {
                          "opacity-60": !uploadTextContent,
                        }
                      )}
                    >
                      <span>{t("uploadYourOwnContent")}</span>
                      <Checkbox
                        name="UPLOAD_FILE"
                        checked={uploadTextContent}
                        onChange={(e: any) =>
                          setFieldValue("UPLOAD_FILE", e.target.checked)
                        }
                        className="bg-white !h-[14px] !w-[14px] !rounded !border !border-gray-300  focus:!ring-0 focus:!ring-offset-0 !text-primary"
                      />
                    </div>
                  )}
                </div>

                <Show IF={uploadTextContent}>
                  <>
                    <CustomDragger
                      {...UploadInputProps((v) => setFieldValue("FILES", v))}
                      name="FILES"
                      className="mt-5 flex min-h-[125px] flex-col items-center justify-center rounded-lg border border-gray-200 px-[24px] py-[16px]"
                    >
                      <>
                        <div className="text-14 text-content">
                          <span className="text-primary font-medium">
                            {t("selectDocument")}
                          </span>{" "}
                          {t("orDropHere")}
                        </div>
                        <div className="text-14 text-content">
                          DOC, DOCX, PDF, PAGES
                        </div>
                      </>
                    </CustomDragger>
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="FILES"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </>
                </Show>
              </div>

              <div className="mt-5">
                <div className="mb-1.5 block">
                  <label
                    htmlFor="TARGET_LINK"
                    className="text-14 leading-20 font-medium text-gray-700"
                  >
                    {t("linkTarget")}*
                  </label>
                </div>
                <Field
                  type="text"
                  id="TARGET_LINK"
                  name="TARGET_LINK"
                  placeholder={t("Which URL should be linked?")}
                  className="border-outline-2 h-11 w-full rounded-lg border px-3.5 text-[15px] text-gray-500 focus:border-gray-500"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="TARGET_LINK"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <Show IF={!uploadTextContent}>
                <>
                  <div className="mt-5">
                    <div className="mb-1.5 flex space-x-1">
                      <label
                        htmlFor="ARTICLE_HEADLINE"
                        className="text-14 leading-20 font-medium text-gray-700"
                      >
                        {t("topic")}*
                      </label>
                      <Popover
                        content={<TOPIC_CONTENT />}
                        title={t("Topic Optimization: The Most Important Tips")}
                      >
                        <QuestionMarkCircleIcon className="mt-[1px] w-[16px]" />
                      </Popover>
                    </div>
                    <div className="flex gap-3">
                      <Show IF={!isActiveAiTopicInput}>
                        <Field
                          type="text"
                          id="ARTICLE_HEADLINE"
                          name="ARTICLE_HEADLINE"
                          placeholder={t("whatTopicShouldTextCover")}
                          className="border-outline-2 h-11 w-full rounded-lg border px-3.5 text-[15px] text-gray-500 focus:border-gray-500"
                        />
                      </Show>
                      <Show IF={isActiveAiTopicInput}>
                        <div className="aiTopicInputWrapper">
                          <input
                            id="aiTopicInput"
                            placeholder="Type a keyword here"
                            value={aiTopicKeyword}
                            className="aiTopicInput"
                            onChange={(e) => {
                              setAiTopicKeyword(e.target.value);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                generateTopic(values?.TARGET_LINK);
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="absolute top-[8px] right-[6px] z-10 flex w-[32px] items-center justify-center"
                            onClick={() => generateTopic(values?.TARGET_LINK)}
                          >
                            <Show IF={isGeneratingTopic}>
                              <Spin
                                className="mt-[4px] !w-[28px]"
                                indicator={
                                  <LoadingOutlined
                                    spin
                                    className="fill-[#3D50EA]"
                                  />
                                }
                              />
                            </Show>
                            <Show
                              IF={!isGeneratingTopic && !!aiTopicKeyword.trim()}
                            >
                              <ArrowSquareRightIcon className="h-[28px] w-[28px] fill-[#3D50EA]" />
                            </Show>
                          </button>
                        </div>
                      </Show>
                      <Tooltip title={t("aiGeneratedTopic")}>
                        <Button
                          className="h-[44px]!"
                          htmlType="button"
                          disabled={!!aiTopics?.length}
                          onClick={() => {
                            setAiTopicKeyword("");
                            !!!aiTopics?.length
                              ? setIsActiveAiTopicInput(!isActiveAiTopicInput)
                              : setIsActiveAiTopicInput(false);
                          }}
                        >
                          <AiGenerateIcon
                            className={cn("mr-3 h-[18px] stroke-[#3D50EA]")}
                          />
                          <AiBadgeIcon className="absolute top-[6px] right-[6px]" />
                        </Button>
                      </Tooltip>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-y-2">
                      {aiTopics?.map((item) => (
                        <Tag.CheckableTag
                          key={item}
                          checked={values?.ARTICLE_HEADLINE === item}
                          onChange={() =>
                            setFieldValue("ARTICLE_HEADLINE", item)
                          }
                          className={cn(
                            values?.ARTICLE_HEADLINE !== item &&
                              "bg-[#E9F4FE] font-medium text-[#0F48BA]"
                          )}
                          onClick={() =>
                            setFieldValue("ARTICLE_HEADLINE", item)
                          }
                        >
                          {item}
                        </Tag.CheckableTag>
                      ))}
                    </div>
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="ARTICLE_HEADLINE"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                </>
              </Show>

              <div className="mt-5">
                <div className="mb-1.5 flex space-x-1">
                  <label
                    htmlFor="ANCHOR_TEXT"
                    className="text-14 leading-20 font-medium text-gray-700"
                  >
                    {t("Anchor text")}*
                  </label>
                  <Popover
                    content={<ANCHOR_TEXT_CONTENT />}
                    title={t(
                      "Anchor Text Optimization: The Most Important Tips"
                    )}
                  >
                    <QuestionMarkCircleIcon className="mt-[1px] w-[16px]" />
                  </Popover>
                </div>
                <div className="flex gap-3">
                  <Show IF={!isActiveAiAnchorInput || uploadTextContent}>
                    <Field
                      type="text"
                      id="ANCHOR_TEXT"
                      name="ANCHOR_TEXT"
                      disabled={autoAnchorText}
                      placeholder={t("whichAnchorTextShouldBeUsed")}
                      className={cn(
                        "border-outline-2 h-11 w-full rounded-lg border border-border-1 px-3.5 text-[15px] text-gray-500 transition-all focus:border-gray-500",
                        {
                          "opacity-60": autoAnchorText,
                        }
                      )}
                    />
                  </Show>

                  <Show IF={isActiveAiAnchorInput && !uploadTextContent}>
                    <div className="aiTopicInputWrapper">
                      <input
                        id="aiAnchorInput"
                        placeholder="Type a keyword here"
                        value={aiAnchorKeyword}
                        className="aiTopicInput"
                        onChange={(e) => setAiAnchorKeyword(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            generateAnchor(values?.TARGET_LINK);
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="absolute !h-[44px] top-[8px] right-[6px] z-10 flex w-[32px] items-center justify-center"
                        onClick={() => generateAnchor(values?.TARGET_LINK)}
                      >
                        <Show IF={isGeneratingAnchorText}>
                          <Spin
                            className="!h-[44px] mt-[4px] !w-[28px]"
                            indicator={
                              <LoadingOutlined
                                spin
                                className="fill-[#3D50EA]"
                              />
                            }
                          />
                        </Show>
                        <Show
                          IF={
                            !isGeneratingAnchorText && !!aiAnchorKeyword.trim()
                          }
                        >
                          <ArrowSquareRightIcon className="h-[28px] w-[28px] fill-[#3D50EA]" />
                        </Show>
                      </button>
                    </div>
                  </Show>

                  <Show IF={!uploadTextContent}>
                    <Tooltip title={t("aiGeneratedAnchortext")}>
                      <Button
                        className="h-[44px]!"
                        htmlType="button"
                        disabled={!!aiAnchorTexts?.length}
                        onClick={() => {
                          setAiAnchorKeyword("");
                          !!!aiAnchorTexts?.length
                            ? setIsActiveAiAnchorInput(!isActiveAiAnchorInput)
                            : setIsActiveAiAnchorInput(false);
                        }}
                      >
                        <AiGenerateIcon
                          className={cn("mr-3 h-[18px] stroke-[#3D50EA]")}
                        />
                        <AiBadgeIcon className="absolute top-[6px] right-[6px]" />
                      </Button>
                    </Tooltip>
                  </Show>
                </div>
                <div className="mt-3 flex flex-wrap gap-y-2">
                  {aiAnchorTexts?.map((item) => (
                    <Tag.CheckableTag
                      key={item}
                      checked={values?.ANCHOR_TEXT === item}
                      onChange={() => setFieldValue("ANCHOR_TEXT", item)}
                      className={cn(
                        values?.ANCHOR_TEXT !== item &&
                          "bg-[#E9F4FE] font-medium text-[#0F48BA]"
                      )}
                      onClick={() => setFieldValue("ANCHOR_TEXT", item)}
                    >
                      {item}
                    </Tag.CheckableTag>
                  ))}
                </div>
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="ANCHOR_TEXT"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />

                <div
                  onClick={() => {
                    setAutoAnchorText(!autoAnchorText);
                    if (!autoAnchorText) {
                      setPreviousAnkerVal(values.ANCHOR_TEXT);
                      setFieldValue(
                        "ANCHOR_TEXT",
                        t("letLinkbrokerChooseAnchorText")
                      );
                    } else {
                      setFieldValue("ANCHOR_TEXT", previousAnkerVal);
                    }
                  }}
                  className="mt-3 flex max-w-max items-center gap-3 pl-1.5"
                >
                  <Checkbox
                    name="AUTO_CONTENT"
                    checked={autoAnchorText}
                    onChange={() => {
                      setAutoAnchorText(!autoAnchorText);
                      if (!autoAnchorText) {
                        setPreviousAnkerVal(values.ANCHOR_TEXT);
                        setFieldValue(
                          "ANCHOR_TEXT",
                          t("letLinkbrokerChooseAnchorText")
                        );
                      } else {
                        setFieldValue("ANCHOR_TEXT", previousAnkerVal);
                      }
                    }}
                    className="!h-[16px] !w-[16px] !rounded !border !border-gray-300 bg-white focus:!ring-0 focus:!ring-offset-0 !text-primary"
                  />

                  <span className="text-14 text-[#667085]">
                    {t("Let linkbroker choose anchor text")}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-14 mt-5 leading-20 font-medium text-gray-700">
                  {t("publication")}*
                </div>

                <div className="mt-3 grid grid-cols-2 gap-5">
                  <div
                    onClick={() => {
                      setValue(null);
                      setChooseDueOn(false);
                      setFieldValue("DUE_ON", "today");
                    }}
                    className={cn(
                      "flex h-11 cursor-pointer items-center justify-between rounded-md border border-gray-200 px-4 text-[13px] text-[#667085] transition-all",
                      {
                        "opacity-60": chooseDueOn,
                      }
                    )}
                  >
                    <span>{t("asSoonAsPossible")}</span>
                    <Checkbox
                      checked={!chooseDueOn}
                      onChange={() => {
                        setValue(null);
                        setChooseDueOn(false);
                        setFieldValue("DUE_ON", "today");
                      }}
                      className="bg-white !h-[16px] !w-[16px] !rounded !border !border-gray-300  focus:!ring-0 focus:!ring-offset-0 !text-primary"
                    />
                  </div>
                  <div>
                    <div
                      onClick={() => {
                        setChooseDueOn(true);
                        if (values.DUE_ON === "today") {
                          setFieldValue("DUE_ON", "");
                        }

                        document
                          .getElementsByClassName("picker-toggle")[0]
                          // @ts-ignore
                          .click();
                      }}
                      className={cn(
                        "flex h-11 cursor-pointer items-center justify-between rounded-md border border-gray-200 px-4 text-[13px] text-[#667085] transition-all"
                      )}
                    >
                      <div
                        className="flex-1 w-full h-full flex items-center"
                        onClick={(e) => {
                          e.stopPropagation();
                          setChooseDueOn(true);
                        }}
                      >
                        <Datepicker
                          popoverDirection="down"
                          useRange={false}
                          value={value || defaultValue}
                          asSingle
                          readOnly
                          toggleClassName="picker-toggle"
                          onChange={(val: any, e) => {
                            if (val && val.startDate) {
                              handleValueChange(val, (v) => {
                                setFieldValue("DUE_ON", v);
                                setChooseDueOn(true);
                              });
                            }
                          }}
                          placeholder={t("schedulePublication")}
                          inputClassName={cn(
                            "border-transparent focus:border-transparent focus:ring-0 flex-1 border-0 p-0 w-full text-14 focus:outline-none outline-none border-none text-left h-full cursor-pointer text-gray-700 font-medium placeholder:text-[#667085] bg-transparent",
                            {
                              "opacity-60": !chooseDueOn,
                            }
                          )}
                          containerClassName="relative w-full text-gray-700 picker-container flex items-center h-full"
                          toggleIcon={() => <></>}
                          displayFormat={`${moment(value?.startDate).format(
                            "DD"
                          )}.-${moment(value?.endDate).format("DD")}..${
                            moment(value?.startDate).format("MM") ===
                            moment(value?.endDate).format("MM")
                              ? moment(value?.endDate).format("MM") // Same month, just show the month once
                              : moment(value?.endDate).format("MM") // Different months, show only the end month with double dots
                          }.${moment(value?.endDate).format("YYYY")}`}
                          minDate={
                            new Date().getDay() > 2 // Check if the day is after Tuesday (Tuesday = 2)
                              ? startOfWeek(new Date(), {
                                  weekStartsOn: 0,
                                  // @ts-ignore
                                  next: true,
                                }) // Set minDate to start of next week
                              : new Date() // Otherwise, today is valid
                          }
                        />
                      </div>
                      <Checkbox
                        checked={chooseDueOn}
                        onChange={() => {
                          setChooseDueOn(true);
                          if (values.DUE_ON === "today") {
                            setFieldValue("DUE_ON", "");
                          }
                          document
                            .getElementsByClassName("picker-toggle")[0]
                            // @ts-ignore
                            .click();
                        }}
                        className="bg-white !h-[16px] !w-[16px] !rounded !border !border-gray-300  focus:!ring-0 focus:!ring-offset-0 !text-primary"
                      />
                    </div>
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="DUE_ON"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-1.5 block">
                  <label
                    htmlFor="A_DDITIONAL_INFORMATION"
                    className="text-14 leading-20 font-medium text-gray-700"
                  >
                    {t("Comments")}
                  </label>
                </div>
                <Field
                  as="textarea"
                  rows={3}
                  id="A_DDITIONAL_INFORMATION"
                  name="A_DDITIONAL_INFORMATION"
                  placeholder={t("doYouHaveAnyWishesOrComments")}
                  className="border-outline-2 min-h-11 w-full rounded-lg border px-3.5 text-[15px] text-gray-500 focus:border-gray-500"
                />
                <ErrorMessage
                  render={(m) => (
                    <div className="text-14 p-1 text-red-500">{t(m)}</div>
                  )}
                  name="A_DDITIONAL_INFORMATION"
                  component="div"
                  className="text-14 p-1 text-red-500"
                />
              </div>

              <div className="mt-5 grid w-full grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={props.onClose}
                  className="bg-secondary h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal text-[#667085] hover:opacity-70"
                >
                  {t("Cancel")}
                </button>

                <FormButton
                  type="submit"
                  className="flex items-center justify-center h-[40px] min-h-[40px] w-full flex-1 rounded-md bg-[#4BC34B] text-[15px] font-semibold text-white hover:opacity-70"
                  loading={isSubmitting}
                >
                  {t("sendNow")}
                </FormButton>
              </div>
            </Form>
          )}
        </Formik>
      </article>
    </DrawerModal>
  );
}
