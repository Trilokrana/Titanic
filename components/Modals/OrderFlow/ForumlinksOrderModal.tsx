import {
  AiBadgeIcon,
  AiGenerateIcon,
  ArrowSquareRightIcon,
  CheckSquareIcon,
  EditIcon,
  InfoCircleIcon,
  OrdersColorfulIcon,
  PlusSquareIcon,
  XIcon,
} from "@/components/Icons";
import { CustomizePackageOrderSchema } from "@/schema/order";
import { IOrderDetails } from "@/types/order";
import Axios from "@/utils/axios";
import { generateArr } from "@/utils/functions";
import { Button, Collapse, Input, message, Spin, Tag, Tooltip } from "antd";
import clsx from "clsx";
import { Checkbox, ModalProps, Spinner } from "flowbite-react";
import { ErrorMessage, Field, FieldArray, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
import { useEffect, useState } from "react";
import Datepicker from "react-tailwindcss-datepicker";
import FormButton from "../../Customized/FormButton";
import CustomTooltip from "../../Customized/Tooltip";
import DrawerModal from "../Others/DrawerModal";
import Show from "@/components/Others/Show";
import { LoadingOutlined } from "@ant-design/icons";

const { TextArea } = Input;

interface ForumlinksOrderModalProps extends ModalProps {
  order: IOrderDetails;
  onCustomizeComplete: (updatedOrder: IOrderDetails, close?: boolean) => void;
}
type DetailObject = {
  TARGET_LINK: string;
  ANCHOR_TEXT: string;
  ADDITIONAL_INFORMATION?: string;
  DUE_ON?: string;
};

export default function ForumlinksOrderModal({
  order,
  onCustomizeComplete,
  ...props
}: ForumlinksOrderModalProps) {
  // State for per-fulfillment publication scheduling
  const [chooseDueOnArr, setChooseDueOnArr] = useState<boolean[]>([]);
  const [dateValueArr, setDateValueArr] = useState<any[]>([]);
  const { t, lang } = useTranslation("global");
  const general = useTranslation("global");
  const [loading, setLoading] = useState(true);
  const [initialValue, setInitialValue] = useState<DetailObject[]>([]);
  const [collapseActive, setCollapseActive] = useState("");

  const [isActiveAiAnchorInputArr, setIsActiveAiAnchorInputArr] = useState<
    boolean[]
  >([]);
  const [aiAnchorKeywordArr, setAiAnchorKeywordArr] = useState<string[]>([]);
  const [isGeneratingAnchorTextArr, setIsGeneratingAnchorTextArr] = useState<
    boolean[]
  >([]);
  const [aiAnchorTextsArr, setAiAnchorTextsArr] = useState<any[][]>([]);

  const generateAnchor = async (target: string, idx: number) => {
    const publisher = "";
    const orderId = order?.ID;
    const keyword = aiAnchorKeywordArr[idx];

    if (!!!target || !!!keyword) {
      return message.error(t("Please enter Target link & Keyword first!"));
    }

    // Set loading for this index
    setIsGeneratingAnchorTextArr((arr) => {
      const copy = [...arr];
      copy[idx] = true;
      return copy;
    });
    try {
      const { data } = await Axios.post(`/api/ai/generate-anchor-topic`, {
        publisher,
        target,
        keyword,
        type: "anchor",
        orderId,
      });
      setAiAnchorTextsArr((arr) => {
        const copy = [...arr];
        copy[idx] = data?.data || [];
        return copy;
      });
    } catch (error) {
      message.error(t("AI is unable to generate the anchor text!"));
    } finally {
      setIsGeneratingAnchorTextArr((arr) => {
        const copy = [...arr];
        copy[idx] = false;
        return copy;
      });
      setIsActiveAiAnchorInputArr((arr) => {
        const copy = [...arr];
        copy[idx] = false;
        return copy;
      });
    }
  };

  const handleSubmit = async ({ FULFILLMENTS }: any, { resetForm }: any) => {
    // ✅ Prepare Data for Bulk API Call
    let bulkOrders = [];

    for (let i = 0; i < FULFILLMENTS.length; i++) {
      if (order.FULFILLMENTS.length > i) {
        continue;
      }

      const { ADDITIONAL_INFORMATION, ANCHOR_TEXT, TARGET_LINK, ...values } =
        FULFILLMENTS[i];

      if (!TARGET_LINK?.trim()) {
        continue;
      }

      let dataToSend: any = {
        ID: order.ID,
        IS_FORENLINK: true,
        TARGET_LINK: TARGET_LINK?.trim(),
        DUE_ON: "today",
        ...values,
      };

      if (order.BACKLINKS_COUNT === order.FULFILLMENTS?.length + 1) {
        dataToSend.STATUS = "CUSTOMIZED";
      }

      if (ANCHOR_TEXT !== t("Let linkbroker choose anchor text")) {
        dataToSend.ANCHOR_TEXT = ANCHOR_TEXT;
      }

      if (ADDITIONAL_INFORMATION?.length) {
        dataToSend.ADDITIONAL_INFORMATION = ADDITIONAL_INFORMATION;
      }

      bulkOrders.push(dataToSend);
    }

    // ✅ If No Orders to Send, Exit
    if (bulkOrders.length === 0) {
      return message.error(t("NO_VALID_ORDERS"));
    }

    try {
      // ✅ Send Bulk API Request
      let bulkResponse = await Axios.post(
        "/api/v2/orders/customize-bulk",
        bulkOrders
      );

      if (
        !bulkResponse?.data ||
        !Array.isArray(bulkResponse.data) ||
        bulkResponse.data.length === 0
      ) {
        return message.error(t("SOMETHING_WRONG"));
      }

      // ✅ Handle `get_order()` Response
      let processedOrders = bulkResponse.data; // Now contains full order details

      // ✅ Notify Completion with Full Order List
      resetForm();
      onCustomizeComplete(processedOrders?.[0]);
      message.success(`${t("ORDER_CUSTOMIZED")}`);
    } catch (error) {
      message.error(t("SOMETHING_WRONG"));
    }
  };

  useEffect(() => {
    if (loading && order.BACKLINKS_COUNT > 0) {
      let arr = generateArr(order.BACKLINKS_COUNT).map(() => ({
        TARGET_LINK: "",
        ANCHOR_TEXT: "",
        ADDITIONAL_INFORMATION: "",
        DUE_ON: "today",
      }));

      for (let i = 0; i < order.FULFILLMENTS.length; i++) {
        const { TARGET_LINK, ANCHOR_TEXT, ADDITIONAL_INFORMATION, DUE_ON } =
          order.FULFILLMENTS[i];
        arr[i] = {
          TARGET_LINK: TARGET_LINK as string,
          ANCHOR_TEXT: ANCHOR_TEXT ?? t("Let linkbroker choose anchor text"),
          ADDITIONAL_INFORMATION: ADDITIONAL_INFORMATION ?? "",
          DUE_ON: DUE_ON ?? "today",
        };
      }

      setInitialValue(arr);
      setLoading(false);
      setCollapseActive(order.FULFILLMENTS.length.toString());

      setChooseDueOnArr(Array(Number(order.BACKLINKS_COUNT)).fill(false));
      setDateValueArr(Array(Number(order.BACKLINKS_COUNT)).fill(null));

      setIsActiveAiAnchorInputArr(
        Array(Number(order.BACKLINKS_COUNT)).fill(false)
      );
      setAiAnchorKeywordArr(Array(Number(order.BACKLINKS_COUNT)).fill(""));
      setAiAnchorTextsArr(Array(Number(order.BACKLINKS_COUNT)).fill([]));
      setIsGeneratingAnchorTextArr(
        Array(Number(order.BACKLINKS_COUNT)).fill(false)
      );
    }
  }, [loading, order]);

  useEffect(() => {
    if (!loading) setLoading(true);
  }, [order.FULFILLMENTS?.length]);

  return (
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col  h-full">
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

        <hr className="mb-6 h-[1px] mt-6 border-outline-2" />

        {loading || initialValue.length === 0 ? (
          <div className="flex items-center justify-center h-[60vh]">
            <Spinner />
          </div>
        ) : (
          <Formik
            initialValues={{
              FULFILLMENTS: initialValue,
            }}
            validationSchema={CustomizePackageOrderSchema}
            onSubmit={handleSubmit}
          >
            {({ values, errors, isSubmitting, setFieldValue }) => (
              <Form>
                <div>
                  <div className="overflow-y-auto h-[calc(100vh-260px)]">
                    <FieldArray
                      name="FULFILLMENTS"
                      render={({ move, swap, push, insert, unshift, pop }) => (
                        <Collapse
                          ghost
                          accordion
                          activeKey={collapseActive}
                          onChange={(key) => {
                            if (Array.isArray(key)) {
                              setCollapseActive(key[0] || "");
                            } else {
                              setCollapseActive(key || "");
                            }
                          }}
                          defaultActiveKey={order.FULFILLMENTS.length.toString()}
                        >
                          {values.FULFILLMENTS.map((item, index) => (
                            <Collapse.Panel
                              collapsible={
                                index < order.FULFILLMENTS?.length
                                  ? "disabled"
                                  : undefined
                              }
                              showArrow={false}
                              key={index}
                              forceRender
                              header={
                                <div className="flex items-center justify-between">
                                  <div className="text-14 font-medium text-[#475467]">
                                    {index + 1}. Forumlink
                                  </div>
                                  {index < order.FULFILLMENTS?.length ? (
                                    <div className="h-[38px] w-[38px] rounded-md bg-[#E9F8EF] flex items-center justify-center">
                                      <CheckSquareIcon className="h-[18px] w-[18px]" />
                                    </div>
                                  ) : collapseActive === index.toString() ? (
                                    <div className="h-[38px] w-[38px] rounded-md bg-[#EEF4FF] flex items-center justify-center">
                                      <EditIcon className="h-[18px] w-[18px]" />
                                    </div>
                                  ) : (
                                    <div className="h-[38px] w-[38px] rounded-md bg-secondary flex items-center justify-center">
                                      <PlusSquareIcon className="h-[18px] w-[18px]" />
                                    </div>
                                  )}
                                </div>
                              }
                            >
                              <div className="grid grid-cols-2 gap-5">
                                <div className="col-span-2">
                                  <Field
                                    as={Input}
                                    type="text"
                                    id="TARGET_LINK"
                                    name={`FULFILLMENTS.${index}.TARGET_LINK`}
                                    placeholder={`${t("Link target")}*`}
                                    className="h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                                    suffix={
                                      <CustomTooltip
                                        content={general.t(
                                          "Which URL do you want your backlink to link to?"
                                        )}
                                      >
                                        <InfoCircleIcon />
                                      </CustomTooltip>
                                    }
                                  />
                                  <ErrorMessage
                                    render={(m) => (
                                      <div className="text-14 p-1 text-red-500">
                                        {t(m)}
                                      </div>
                                    )}
                                    name={`FULFILLMENTS.${index}.TARGET_LINK`}
                                    component="div"
                                    className="text-14 p-1 text-red-500"
                                  />
                                </div>

                                <div className="col-span-2 flex gap-3">
                                  <Show IF={!isActiveAiAnchorInputArr[index]}>
                                    <Field
                                      as={Input}
                                      id="ANCHOR_TEXT"
                                      name={`FULFILLMENTS.${index}.ANCHOR_TEXT`}
                                      disabled={
                                        values.FULFILLMENTS[index]
                                          .ANCHOR_TEXT ===
                                        t("Let linkbroker choose anchor text")
                                      }
                                      placeholder={`${t("Anchor text")}*`}
                                      suffix={
                                        <CustomTooltip
                                          content={general.t(
                                            "What should the linked keyword be?"
                                          )}
                                        >
                                          <InfoCircleIcon />
                                        </CustomTooltip>
                                      }
                                      className={clsx(
                                        "h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500 transition-all",
                                        {
                                          "opacity-60":
                                            values.FULFILLMENTS[index]
                                              .ANCHOR_TEXT ===
                                            t(
                                              "Let linkbroker choose anchor text"
                                            ),
                                        }
                                      )}
                                    />
                                  </Show>

                                  <Show IF={isActiveAiAnchorInputArr[index]}>
                                    <div className="aiTopicInputWrapper">
                                      <input
                                        id={`aiAnchorInput-${index}`}
                                        placeholder="Type a keyword here"
                                        value={aiAnchorKeywordArr[index] || ""}
                                        className="aiTopicInput"
                                        onChange={(e) => {
                                          const arr = [...aiAnchorKeywordArr];
                                          arr[index] = e.target.value;
                                          setAiAnchorKeywordArr(arr);
                                        }}
                                        onKeyDown={(e) => {
                                          e.preventDefault();
                                          if (e.key === "Enter") {
                                            generateAnchor(
                                              values?.FULFILLMENTS[index]
                                                ?.TARGET_LINK,
                                              index
                                            );
                                          }
                                        }}
                                      />
                                      <button
                                        type="button"
                                        className="absolute right-[6px] top-[8px] z-10 w-[32px] flex justify-center items-center"
                                        onClick={() =>
                                          generateAnchor(
                                            values?.FULFILLMENTS[index]
                                              ?.TARGET_LINK,
                                            index
                                          )
                                        }
                                      >
                                        <Show
                                          IF={
                                            isGeneratingAnchorTextArr[index] ===
                                            true
                                          }
                                        >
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
                                            isGeneratingAnchorTextArr[index] ===
                                              false &&
                                            !!(
                                              aiAnchorKeywordArr[index] || ""
                                            ).trim()
                                          }
                                        >
                                          <ArrowSquareRightIcon className="w-[28px] h-[28px] fill-[#3D50EA] " />
                                        </Show>
                                      </button>
                                    </div>
                                  </Show>

                                  <Tooltip title={t("AI-generated Anchortext")}>
                                    <Button
                                      className="h-[44px]"
                                      htmlType="button"
                                      disabled={
                                        !!aiAnchorTextsArr[index]?.length
                                      }
                                      onClick={() => {
                                        setAiAnchorKeywordArr((arr) => {
                                          const copy = [...arr];
                                          copy[index] = "";
                                          return copy;
                                        });
                                        if (!aiAnchorTextsArr[index]?.length) {
                                          setIsActiveAiAnchorInputArr((arr) => {
                                            const copy = [...arr];
                                            copy[index] = !copy[index];
                                            return copy;
                                          });
                                        } else {
                                          setIsActiveAiAnchorInputArr((arr) => {
                                            const copy = [...arr];
                                            copy[index] = false;
                                            return copy;
                                          });
                                        }
                                      }}
                                    >
                                      <AiGenerateIcon
                                        className={clsx(
                                          "h-[18px] mr-3 stroke-[#3D50EA]"
                                        )}
                                      />
                                      <AiBadgeIcon className="absolute right-[6px] top-[6px]" />
                                    </Button>
                                  </Tooltip>
                                </div>

                                <Show IF={!!aiAnchorTextsArr[index]?.length}>
                                  <div className="col-span-2 flex flex-wrap gap-y-2">
                                    {aiAnchorTextsArr[index]?.map((item) => (
                                      <Tag.CheckableTag
                                        key={item}
                                        checked={
                                          values.FULFILLMENTS[index]
                                            ?.ANCHOR_TEXT === item
                                        }
                                        onChange={() =>
                                          setFieldValue(
                                            `FULFILLMENTS.${index}.ANCHOR_TEXT`,
                                            item
                                          )
                                        }
                                        className={clsx(
                                          values.FULFILLMENTS[index]
                                            ?.ANCHOR_TEXT !== item &&
                                            "bg-[#E9F4FE] text-[#0F48BA] font-medium"
                                        )}
                                        onClick={() =>
                                          setFieldValue(
                                            `FULFILLMENTS.${index}.ANCHOR_TEXT`,
                                            item
                                          )
                                        }
                                      >
                                        {item}
                                      </Tag.CheckableTag>
                                    ))}
                                  </div>
                                </Show>

                                <ErrorMessage
                                  render={(m) => (
                                    <div className="text-14 p-1 text-red-500">
                                      {t(m)}
                                    </div>
                                  )}
                                  name={`FULFILLMENTS.${index}.ANCHOR_TEXT`}
                                  component="div"
                                  className="text-14 p-1 text-red-500"
                                />

                                <div className="pl-1.5 flex gap-3">
                                  <Checkbox
                                    name="AUTO_CONTENT"
                                    onChange={(e) => {
                                      let checked = e.target.checked;
                                      if (checked) {
                                        setFieldValue(
                                          `FULFILLMENTS.${index}.ANCHOR_TEXT`,
                                          t("Let linkbroker choose anchor text")
                                        );
                                      } else {
                                        setFieldValue(
                                          `FULFILLMENTS.${index}.ANCHOR_TEXT`,
                                          ""
                                        );
                                      }
                                    }}
                                    className="bg-white"
                                    theme={{
                                      root: {
                                        base: "mt-0.5 h-[16px] w-[16px] rounded border border-gray-300 bg-gray-100 focus:ring-0 focus:ring-offset-0 text-primary",
                                      },
                                    }}
                                  />

                                  <span className="text-[13px] text-[#667085]">
                                    {t("Let linkbroker choose anchor text")}
                                  </span>
                                </div>
                                <div className="col-span-2">
                                  <Field
                                    as={TextArea}
                                    rows={3}
                                    id="ADDITIONAL_INFORMATION"
                                    name={`FULFILLMENTS.${index}.ADDITIONAL_INFORMATION`}
                                    placeholder={t(
                                      "Do you have any wishes or comments to add?"
                                    )}
                                    className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-1 text-[15px] text-gray-500 "
                                  />
                                  <ErrorMessage
                                    render={(m) => (
                                      <div className="text-14 p-1 text-red-500">
                                        {t(m)}
                                      </div>
                                    )}
                                    name={`FULFILLMENTS.${index}.ADDITIONAL_INFORMATION`}
                                    component="div"
                                    className="text-14 p-1 text-red-500"
                                  />
                                </div>
                                {/* Publication scheduling section */}
                                <div className="col-span-2">
                                  <div className="text-14 -mt-2 leading-20 text-gray-700 font-medium">
                                    {t("Publication")}*
                                  </div>
                                  <div className="mt-3 grid grid-cols-2 gap-5">
                                    <div
                                      onClick={() => {
                                        let arr = [...dateValueArr];
                                        arr[index] = null;
                                        setDateValueArr(arr);

                                        let chooseArr = [...chooseDueOnArr];
                                        chooseArr[index] = false;
                                        setChooseDueOnArr(chooseArr);

                                        setFieldValue(
                                          `FULFILLMENTS.${index}.DUE_ON`,
                                          "today"
                                        );
                                      }}
                                      className={clsx(
                                        "h-[44px] cursor-pointer flex justify-between items-center border border-gray-200 rounded-md text-[13px] px-[16px] text-[#667085] transition-all",
                                        {
                                          "opacity-60": chooseDueOnArr[index],
                                        }
                                      )}
                                    >
                                      <span>{t("As soon as possible")}</span>
                                      <Checkbox
                                        checked={!chooseDueOnArr[index]}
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
                                          let chooseArr = [...chooseDueOnArr];
                                          chooseArr[index] = true;
                                          setChooseDueOnArr(chooseArr);

                                          if (
                                            values.FULFILLMENTS[index]
                                              .DUE_ON === "today"
                                          ) {
                                            setFieldValue(
                                              `FULFILLMENTS.${index}.DUE_ON`,
                                              ""
                                            );
                                          }

                                          document
                                            .getElementsByClassName(
                                              "picker-toggle"
                                            )
                                            [index] // @ts-ignore
                                            .click();
                                        }}
                                        className={clsx(
                                          "h-[44px] cursor-pointer flex justify-between items-center border border-gray-200 rounded-md text-[13px] px-[16px] text-[#667085] transition-all"
                                        )}
                                      >
                                        <div
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            let chooseArr = [...chooseDueOnArr];
                                            chooseArr[index] = true;
                                            setChooseDueOnArr(chooseArr);
                                          }}
                                        >
                                          <Datepicker
                                            useRange={false}
                                            value={dateValueArr[index] || null}
                                            asSingle
                                            readOnly
                                            toggleClassName="picker-toggle"
                                            onChange={(val: any, e) => {
                                              if (val && val.startDate) {
                                                let arr = [...dateValueArr];
                                                arr[index] = val;
                                                setDateValueArr(arr);

                                                setFieldValue(
                                                  `FULFILLMENTS.${index}.DUE_ON`,
                                                  val.startDate
                                                );
                                                let chooseArr = [
                                                  ...chooseDueOnArr,
                                                ];
                                                chooseArr[index] = true;
                                                setChooseDueOnArr(chooseArr);
                                              }
                                            }}
                                            placeholder={t(
                                              "Schedule publication"
                                            )}
                                            inputClassName={clsx(
                                              "border-transparent focus:border-transparent focus:ring-0 flex-1 border-0 p-0 w-[180px] text-14 focus:outline-none outline-none border-none",
                                              {
                                                "opacity-60":
                                                  !chooseDueOnArr[index],
                                              }
                                            )}
                                            containerClassName="relative w-full text-gray-700 picker-container"
                                            toggleIcon={() => <></>}
                                            minDate={new Date()}
                                          />
                                        </div>
                                        <Checkbox
                                          checked={chooseDueOnArr[index]}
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
                                          <div className="text-14 p-1 text-red-500">
                                            {t(m)}
                                          </div>
                                        )}
                                        name={`FULFILLMENTS.${index}.DUE_ON`}
                                        component="div"
                                        className="text-14 p-1 text-red-500"
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </Collapse.Panel>
                          ))}
                        </Collapse>
                      )}
                    />
                  </div>

                  <div
                    className={clsx(
                      "mt-5 w-full grid grid-cols-2 gap-3 absolute bottom-10 left-0 right-0 px-10"
                    )}
                  >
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
                      // disabled={order.FULFILLMENTS?.length === order.BACKLINKS_COUNT}
                    >
                      {t("Send now!")}
                    </FormButton>
                  </div>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </article>
    </DrawerModal>
  );
}
