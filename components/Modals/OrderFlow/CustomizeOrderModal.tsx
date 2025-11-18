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
import clsx from "clsx";
import { Checkbox, ModalProps } from "flowbite-react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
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
  message,
} from "antd";
import { endOfWeek, startOfWeek } from "date-fns";
import moment from "moment";
import DrawerModal from "../Others/DrawerModal";
import Show from "@/components/Others/Show";
import { ArrowRightCircleIcon } from "@heroicons/react/20/solid";
import { LoadingOutlined } from "@ant-design/icons";
import Button from "@/components/Customized/Button";
const { Dragger } = Upload;

const CustomDragger = styled(Dragger)`
  & .ant-upload {
    border: none !important;
    background: none !important;
  }
`;

interface CustomizeOrderModalProps extends ModalProps {
  order: IOrderDetails;
  onCustomizeComplete: (updatedOrder: IOrderDetails) => void;
}

const defaultValue = new Date();

const TOPIC_CONTENT = () => {
  const { t, lang } = useTranslation("global");

  const topics = [
    {
      title: t("co_topic_1_title"),
      description: t("co_topic_1_description"),
    },
    {
      title: t("co_topic_2_title"),
      description: t("co_topic_2_description"),
    },
    {
      title: t("co_topic_3_title"),
      description: t("co_topic_3_description"),
    },
    {
      title: t("co_topic_4_title"),
      description: t("co_topic_4_description"),
    },
    {
      title: t("co_topic_5_title"),
      description: t("co_topic_5_description"),
    },
  ];
  return (
    <div className="space-y-3 max-w-[320px]">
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
  const { t } = useTranslation("global");

  const tips = [
    {
      label: t("co_anchor_naturalness_label"),
      text: t("co_anchor_naturalness_text"),
    },
    {
      label: t("co_anchor_context_label"),
      text: t("co_anchor_context_text"),
    },
    {
      label: t("co_anchor_relevance_label"),
      text: t("co_anchor_relevance_text"),
    },
    {
      label: t("co_anchor_variation_label"),
      text: t("co_anchor_variation_text"),
    },
    {
      label: t("co_anchor_balance_label"),
      text: t("co_anchor_balance_text"),
    },
    {
      label: t("co_anchor_brand_mentions_label"),
      text: t("co_anchor_brand_mentions_text"),
    },
  ];

  return (
    <div className="space-y-3 max-w-[320px]">
      {tips.map((tip, index) => (
        <div key={index}>
          <div className="text-sm text-gray-800">
            <span className="font-semibold mr-1">{index + 1}.</span>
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
  const { t, lang } = useTranslation("global");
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
      return message.error(t("Please enter Target link & Keyword first!"));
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
      return message.error(t("Please enter Target link & Keyword first!"));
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
    const formattedStartDate = `${new Date(startDate)
      .getDate()
      .toString()
      .padStart(2, "0")}`;
    const formattedEndDate = `${new Date(endDate)
      .getDate()
      .toString()
      .padStart(2, "0")}`;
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
            message.error(`${t("UPLOAD_FAILED")}`);
            break;
          }

          let publicUrl = supabase.storage
            .from("orders")
            .getPublicUrl(data.path);

          publicUrls.push(publicUrl.data.publicUrl);
        }
      }

      message.success(`${t("FILES_UPLOADED")}`);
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
      return message.error(t("SOMETHING_WRONG"));
    } else {
      resetForm();
      onCustomizeComplete(respOrder);
      message.success(`${t("ORDER_CUSTOMIZED")}`);
      setValue(null);
      setUploadTextContent(false);
      setChooseDueOn(true);
    }
  };

  return (
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col overflow-y-auto h-full">
        <header className="flex items-center">
          <OrdersColorfulIcon className="h-[40px] w-[40px]" />

          <div className="flex-1 ml-5 font-semibold text-content">
            <div className="text-20 leading-[30px]">{t("Customize Order")}</div>
          </div>

          <button
            onClick={props.onClose}
            className="h-[32px] w-[32px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:opacity-70"
          >
            <XIcon className="h-[16px] w-[16px] text-primary" />
          </button>
        </header>

        <hr className="h-[1px] mt-6 border-outline-2" />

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
                <div className="text-14 leading-20 mt-5 text-gray-700 font-medium">
                  {t("Text creation")}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-5">
                  <div
                    onClick={() => {
                      setUploadTextContent(false);
                      setFieldValue("UPLOAD_FILE", false);
                    }}
                    className={clsx(
                      "h-[44px] cursor-pointer flex justify-between items-center border border-gray-200 rounded-md text-[13px] px-[16px] text-[#667085] transition-all",
                      {
                        "opacity-60": uploadTextContent,
                        "col-span-2 border-0 bg-secondary":
                          order.EXTENDED_CONTENT,
                      }
                    )}
                  >
                    <span>
                      {t(
                        order.EXTENDED_CONTENT
                          ? "Extended text (1400 words)"
                          : "Free content (700 words)"
                      )}
                    </span>
                    <Checkbox
                      disabled={order.EXTENDED_CONTENT}
                      checked={!uploadTextContent}
                      className="bg-white"
                      theme={{
                        root: {
                          base: "h-[14px] w-[14px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                        },
                      }}
                    />
                  </div>
                  {order.EXTENDED_CONTENT !== true && (
                    <div
                      onClick={() => {
                        setUploadTextContent(true);
                        setFieldValue("UPLOAD_FILE", true);
                      }}
                      className={clsx(
                        "h-[44px] cursor-pointer flex justify-between items-center border border-gray-200 rounded-md text-[13px] px-[16px] text-[#667085] transition-all",
                        {
                          "opacity-60": !uploadTextContent,
                        }
                      )}
                    >
                      <span>{t("Upload your own content")}</span>
                      <Checkbox
                        name="UPLOAD_FILE"
                        checked={uploadTextContent}
                        onChange={(e) =>
                          setFieldValue("UPLOAD_FILE", e.target.checked)
                        }
                        className="bg-white"
                        theme={{
                          root: {
                            base: "h-[14px] w-[14px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                          },
                        }}
                      />
                    </div>
                  )}
                </div>

                <Show IF={uploadTextContent}>
                  <>
                    <CustomDragger
                      {...UploadInputProps((v) => setFieldValue("FILES", v))}
                      name="FILES"
                      className="mt-5 py-[16px] px-[24px] min-h-[125px] flex flex-col justify-center items-center border border-gray-200 rounded-lg"
                    >
                      <>
                        <div className="text-14 text-content">
                          <span className="text-primary font-medium">
                            {t("Select document")}
                          </span>{" "}
                          {t("or drop here")}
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
                    className="text-14 leading-20 text-gray-700 font-medium"
                  >
                    {t("Link target")}*
                  </label>
                </div>
                <Field
                  type="text"
                  id="TARGET_LINK"
                  name="TARGET_LINK"
                  placeholder={t("Which URL should be linked?")}
                  className="h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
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
                        className="text-14 leading-20 text-gray-700 font-medium"
                      >
                        {t("Topic")}*
                      </label>
                      <Popover
                        content={<TOPIC_CONTENT />}
                        title={t("Topic Optimization: The Most Important Tips")}
                      >
                        <QuestionMarkCircleIcon className="w-[16px] mt-[1px]" />
                      </Popover>
                    </div>
                    <div className="flex gap-3">
                      <Show IF={!isActiveAiTopicInput}>
                        <Field
                          type="text"
                          id="ARTICLE_HEADLINE"
                          name="ARTICLE_HEADLINE"
                          placeholder={t("What topic should the text cover?")}
                          className="h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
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
                            className="absolute right-[6px] top-[8px] z-10 w-[32px] flex justify-center items-center"
                            onClick={() => generateTopic(values?.TARGET_LINK)}
                          >
                            <Show IF={isGeneratingTopic}>
                              <Spin
                                className="!w-[28px] mt-[4px]"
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
                              <ArrowSquareRightIcon className="w-[28px] h-[28px] fill-[#3D50EA] " />
                            </Show>
                          </button>
                        </div>
                      </Show>
                      <Tooltip title={t("AI-generated topic")}>
                        <Button
                          className="h-[44px]"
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
                            className={clsx("h-[18px] mr-3 stroke-[#3D50EA]")}
                          />
                          <AiBadgeIcon className="absolute right-[6px] top-[6px]" />
                        </Button>
                      </Tooltip>
                    </div>
                    <div className="flex flex-wrap gap-y-2 mt-3">
                      {aiTopics?.map((item) => (
                        <Tag.CheckableTag
                          key={item}
                          checked={values?.ARTICLE_HEADLINE === item}
                          onChange={() =>
                            setFieldValue("ARTICLE_HEADLINE", item)
                          }
                          className={clsx(
                            values?.ARTICLE_HEADLINE !== item &&
                              "bg-[#E9F4FE] text-[#0F48BA] font-medium"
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
                    className="text-14 leading-20 text-gray-700 font-medium"
                  >
                    {t("Anchor text")}*
                  </label>
                  <Popover
                    content={<ANCHOR_TEXT_CONTENT />}
                    title={t(
                      "Anchor Text Optimization: The Most Important Tips"
                    )}
                  >
                    <QuestionMarkCircleIcon className="w-[16px] mt-[1px]" />
                  </Popover>
                </div>
                <div className="flex gap-3">
                  <Show IF={!isActiveAiAnchorInput || uploadTextContent}>
                    <Field
                      type="text"
                      id="ANCHOR_TEXT"
                      name="ANCHOR_TEXT"
                      disabled={autoAnchorText}
                      placeholder={t("Which anchor text should be used?")}
                      className={clsx(
                        "h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500 transition-all",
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
                        className="absolute right-[6px] top-[8px] z-10 w-[32px] flex justify-center items-center"
                        onClick={() => generateAnchor(values?.TARGET_LINK)}
                      >
                        <Show IF={isGeneratingAnchorText}>
                          <Spin
                            className="!w-[28px] mt-[4px]"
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
                          <ArrowSquareRightIcon className="w-[28px] h-[28px] fill-[#3D50EA] " />
                        </Show>
                      </button>
                    </div>
                  </Show>

                  <Show IF={!uploadTextContent}>
                    <Tooltip title={t("AI-generated Anchortext")}>
                      <Button
                        className="h-[44px]"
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
                          className={clsx("h-[18px] mr-3 stroke-[#3D50EA]")}
                        />
                        <AiBadgeIcon className="absolute right-[6px] top-[6px]" />
                      </Button>
                    </Tooltip>
                  </Show>
                </div>
                <div className="flex flex-wrap gap-y-2 mt-3">
                  {aiAnchorTexts?.map((item) => (
                    <Tag.CheckableTag
                      key={item}
                      checked={values?.ANCHOR_TEXT === item}
                      onChange={() => setFieldValue("ANCHOR_TEXT", item)}
                      className={clsx(
                        values?.ANCHOR_TEXT !== item &&
                          "bg-[#E9F4FE] text-[#0F48BA] font-medium"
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
                        t("Let linkbroker choose anchor text")
                      );
                    } else {
                      setFieldValue("ANCHOR_TEXT", previousAnkerVal);
                    }
                  }}
                  className="mt-3 pl-1.5 flex items-center gap-3 max-w-max"
                >
                  <Checkbox
                    name="AUTO_CONTENT"
                    checked={autoAnchorText}
                    className="bg-white"
                    theme={{
                      root: {
                        base: "h-[16px] w-[16px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                      },
                    }}
                  />

                  <span className="text-14 text-[#667085]">
                    {t("Let linkbroker choose anchor text")}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-14 leading-20 mt-5 text-gray-700 font-medium">
                  {t("Publication")}*
                </div>

                <div className="mt-3 grid grid-cols-2 gap-5">
                  <div
                    onClick={() => {
                      setValue(null);
                      setChooseDueOn(false);
                      setFieldValue("DUE_ON", "today");
                    }}
                    className={clsx(
                      "h-[44px] cursor-pointer flex justify-between items-center border border-gray-200 rounded-md text-[13px] px-[16px] text-[#667085] transition-all",
                      {
                        "opacity-60": chooseDueOn,
                      }
                    )}
                  >
                    <span>{t("As soon as possible")}</span>
                    <Checkbox
                      checked={!chooseDueOn}
                      className="bg-white"
                      theme={{
                        root: {
                          base: "h-[14px] w-[14px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                        },
                      }}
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
                      className={clsx(
                        "h-[44px] cursor-pointer flex justify-between items-center border border-gray-200 rounded-md text-[13px] px-[16px] text-[#667085] transition-all"
                      )}
                    >
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          setChooseDueOn(true);
                        }}
                      >
                        <Datepicker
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
                          placeholder={t("Schedule publication")}
                          inputClassName={clsx(
                            "border-transparent focus:border-transparent focus:ring-0 flex-1 border-0 p-0 w-[180px] text-14 focus:outline-none outline-none border-none",
                            {
                              "opacity-60": !chooseDueOn,
                            }
                          )}
                          containerClassName="relative w-full text-gray-700 picker-container"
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
                        className="bg-white"
                        theme={{
                          root: {
                            base: "h-[14px] w-[14px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                          },
                        }}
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
                    className="text-14 leading-20 text-gray-700 font-medium"
                  >
                    {t("Comments")}
                  </label>
                </div>
                <Field
                  as="textarea"
                  rows={3}
                  id="A_DDITIONAL_INFORMATION"
                  name="A_DDITIONAL_INFORMATION"
                  placeholder={t("Do you have any wishes or comments to add?")}
                  className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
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

              <div className="mt-5 w-full grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={props.onClose}
                  className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#667085] font-normal rounded-md hover:opacity-70"
                >
                  {t("Cancel")}
                </button>

                <FormButton
                  type="submit"
                  className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-[#4BC34B] font-semibold rounded-md text-white hover:opacity-70"
                  loading={isSubmitting}
                >
                  {t("Send now!")}
                </FormButton>
              </div>
            </Form>
          )}
        </Formik>
      </article>
    </DrawerModal>
  );
}
