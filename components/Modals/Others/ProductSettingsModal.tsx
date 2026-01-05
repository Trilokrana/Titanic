import { ProjectColorfulIcon, XIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { IProduct } from "@/types/product";
import Axios from "@/utils/axios";
import { Checkbox, message } from "antd";
import { Switch } from "antd";
import { ModalProps } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import FormButton from "../../Customized/FormButton";
import DrawerModal from "./DrawerModal";
import BulletListEditor from "@/components/Others/BulletListEditor";
import Select from "@/components/Customized/Select";
import Categories from "@/data/categories";
import Show from "@/components/Others/Show";
import { IAB_Categories } from "@/data/iab-cats";
import CompetitorsPopup from "@/components/Others/CompetitorsPopup";

interface ProductSettingsModalProps extends ModalProps {
  product: IProduct;
  onUpdate: () => void;
}

export default function ProductSettingsModal({
  product,
  onUpdate,
  ...props
}: ProductSettingsModalProps) {
  const t = useTranslations("Dashboard");
  const { user } = useShared();
  const { get } = useSearchParams();

  const [available, setAvailable] = useState(false);
  const [acceptExplicit, setAcceptExplicit] = useState<string | null>(null);

  const handleSubmit = async ({ ...values }: any, { resetForm }: any) => {
    let { PREVIOUSLY_ORDERED, ...restProduct } = product;

    delete values?.PREVIOUSLY_ORDERED;
    delete values?.orders;

    let dataToSend = {
      ...restProduct,
      ...values,
      AVAILABLE: available,
      EXPLICIT_CONTENT_TEMP: acceptExplicit,
    };

    delete dataToSend.orders;

    let { data, error } = await (
      await Axios.post("/api/admin/update-product", dataToSend)
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    // @ts-ignore
    props?.onClose();
    resetForm();
    onUpdate();
    message.success(`${t("PRODUCT_UPDATED")}`);
  };

  useEffect(() => {
    setAvailable(product?.AVAILABLE ?? false);
    setAcceptExplicit(product?.EXPLICIT_CONTENT_TEMP ?? null);
  }, [product]);

  return (
    <DrawerModal open={props.open} onClose={props.onCancel as any}>
      <article className="relative flex h-full w-full max-w-[695px] flex-col overflow-y-auto rounded-md bg-white px-10 py-8 pb-10">
        <header className="flex items-center">
          <ProjectColorfulIcon className="h-[40px] w-[40px]" />

          <div className="text-content ml-5 flex-1 font-medium">
            <div className="text-20 leading-[30px]">
              Settings: <span className="font-semibold">{product.DOMAIN}</span>
            </div>
          </div>

          <div className="flex pr-4">
            <Switch checked={available} onChange={setAvailable} />
          </div>

          <button
            onClick={props.onCancel as any}
            className="text-content text-16 bg-secondary flex h-[32px] w-[32px] items-center justify-center rounded-md font-medium hover:opacity-70"
          >
            <XIcon className="text-primary h-[16px] w-[16px]" />
          </button>
        </header>

        <hr className="border-secondary mt-6 h-[1px]" />
        {props.open && (
          <Formik
            initialValues={product}
            // validationSchema={ProductSettingsSchema}
            onSubmit={handleSubmit}
          >
            {({ values, isSubmitting, setFieldValue }) => (
              <Form>
                <div className="mt-5 grid grid-cols-3 gap-5">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="PRICE"
                        className="text-14 leading-20 font-medium text-gray-700"
                      >
                        VK
                      </label>

                      <CompetitorsPopup
                        placement="right"
                        btnText="Comp"
                        domain={product.DOMAIN}
                      />
                    </div>
                    <Field
                      id="VK"
                      name="PRICE"
                      // @ts-ignore
                      value={values.PRICE ?? "N/A"}
                      className="border-outline-2 min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 focus:border-gray-500"
                    />
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="PRICE"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                  {[
                    // { label: "VK", key: "PRICE" },
                    { label: "VK Explicit Content", key: "EXPLICIT_PRICE" },
                    { label: "EK", key: "EK" },
                    { label: "Domain Rating", key: "DR" },
                    { label: "Domain Authority", key: "DA" },
                    { label: "Trustflow", key: "TF" },
                    { label: "Sichtbarkeitsindex", key: "SI" },
                    { label: "Traffic", key: "TRAFFIC" },
                    { label: "Referring Domains", key: "RD" },
                  ].map((field, index) => (
                    <div>
                      <div className="mb-1.5 block">
                        <label
                          htmlFor={field.key}
                          className="text-14 leading-20 font-medium text-gray-700"
                        >
                          {field.label}
                        </label>
                      </div>
                      <Field
                        id="VK"
                        name={field.key}
                        // @ts-ignore
                        value={values[field.key] ?? "N/A"}
                        className="border-outline-2 min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 focus:border-gray-500"
                      />
                      <ErrorMessage
                        render={(m) => (
                          <div className="text-14 p-1 text-red-500">{t(m)}</div>
                        )}
                        name={field.key}
                        component="div"
                        className="text-14 p-1 text-red-500"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-5">
                  {[
                    { label: "3x Discount", key: "3X_DISCOUNT" },
                    { label: "6x Discount", key: "6X_DISCOUNT" },
                  ].map((field, index) => (
                    <div>
                      <div className="mb-1.5 block">
                        <label
                          htmlFor={field.key}
                          className="text-14 leading-20 font-medium text-gray-700"
                        >
                          {field.label}
                        </label>
                      </div>
                      <Field
                        id={field.key}
                        name={field.key}
                        // @ts-ignore
                        value={values[field.key] ?? "N/A"}
                        className="border-outline-2 min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 focus:border-gray-500"
                      />
                      <ErrorMessage
                        render={(m) => (
                          <div className="text-14 p-1 text-red-500">{t(m)}</div>
                        )}
                        name={field.key}
                        component="div"
                        className="text-14 p-1 text-red-500"
                      />
                    </div>
                  ))}
                  <div>
                    <div className="mb-1.5 block">
                      <label
                        htmlFor="SALE"
                        className="text-14 leading-20 font-medium text-gray-700"
                      >
                        VK Sale (%)
                      </label>
                    </div>
                    <div className="relative">
                      <Field
                        id="SALE"
                        name="SALE"
                        placeholder="Enter discount"
                        value={values["SALE"] ?? "N/A"}
                        className="border-outline-2 min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 focus:border-gray-500"
                      />
                      <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-sm text-green-500">
                        <Show IF={!!values["PRICE"] && !!values["SALE"]}>
                          <>
                            ₹
                            {Math.round(
                              values["PRICE"] * (1 - values["SALE"] / 100)
                            )}
                          </>
                        </Show>
                      </div>
                    </div>
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="SALE"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 block">
                      <label
                        htmlFor="SALE"
                        className="text-14 leading-20 font-medium text-gray-700"
                      >
                        VK Sale Explicit(%)
                      </label>
                    </div>
                    <div className="relative">
                      <Field
                        id="EXPLICIT_SALE"
                        name="EXPLICIT_SALE"
                        placeholder="Enter discount"
                        value={values["EXPLICIT_SALE"] ?? "N/A"}
                        className="border-outline-2 min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 focus:border-gray-500"
                      />
                      <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-sm text-green-500">
                        <Show
                          IF={
                            !!values["EXPLICIT_PRICE"] &&
                            !!values["EXPLICIT_SALE"]
                          }
                        >
                          <>
                            ₹
                            {Math.round(
                              // @ts-ignore
                              values["EXPLICIT_PRICE"] *
                                (1 - values["EXPLICIT_SALE"] / 100)
                            )}
                          </>
                        </Show>
                      </div>
                    </div>
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="EXPLICIT_SALE"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                  <div>
                    <div className="mb-1.5 block">
                      <label
                        htmlFor="LINK_TYPE"
                        className="text-14 leading-20 font-medium text-gray-700"
                      >
                        Link Type
                      </label>
                    </div>
                    <Select
                      id="LINK_TYPE"
                      placeholder="Enter discount"
                      value={values["LINK_TYPE"] ?? "N/A"}
                      className="border-outline-2 min-h-[44px] w-full rounded-lg border border-1 text-[15px] text-gray-500 focus:border-gray-500"
                      onChange={(val) => setFieldValue("LINK_TYPE", val)}
                      options={["NOFOLLOW", "DOFOLLOW"].map((i) => ({
                        value: i,
                        label: i,
                      }))}
                    />
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="LINK_TYPE"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-5">
                  <div className="col-span-2">
                    <div className="mb-1.5 flex justify-between">
                      <label
                        htmlFor="EXPLICIT_SUBJECTS_TEMP"
                        className="text-14 leading-20 font-medium text-gray-700"
                      >
                        Explicit Topics
                      </label>
                      <Checkbox
                        checked={acceptExplicit === "YES"}
                        onChange={(e) =>
                          setAcceptExplicit(e.target.checked ? "YES" : null)
                        }
                      >
                        Accept Explicit Topics
                      </Checkbox>
                    </div>
                    <Select
                      mode="multiple"
                      id="EXPLICIT_SUBJECTS_TEMP"
                      allowClear
                      style={{ width: "100%" }}
                      placeholder="Select explicit topics"
                      value={
                        values.EXPLICIT_SUBJECTS_TEMP
                          ? values.EXPLICIT_SUBJECTS_TEMP.split(", ").filter(
                              Boolean
                            )
                          : []
                      }
                      onChange={(selectedValues) =>
                        setFieldValue(
                          "EXPLICIT_SUBJECTS_TEMP",
                          // @ts-ignore
                          selectedValues.join(", ")
                        )
                      }
                      options={[
                        "Gambling/Casino",
                        "CBD/Cannabis",
                        "Crypto/Forex",
                        "Adult/Dating",
                        "Tobacco/Vape",
                      ].map((c) => ({
                        value: c,
                        label: c,
                      }))}
                    />
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="EXPLICIT_SUBJECTS_TEMP"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <div className="mb-1.5 flex justify-between">
                      <label
                        htmlFor="NEW_TAGS"
                        className="text-14 leading-20 font-medium text-gray-700"
                      >
                        Tags
                      </label>
                    </div>
                    <Select
                      mode="multiple"
                      id="NEW_TAGS"
                      allowClear
                      style={{ width: "100%" }}
                      placeholder="Select Tags"
                      value={
                        values.NEW_TAGS
                          ? values.NEW_TAGS.split(", ").filter(Boolean)
                          : []
                      }
                      onChange={(selectedValues) =>
                        setFieldValue(
                          "NEW_TAGS",
                          // @ts-ignore
                          selectedValues.join(", ")
                        )
                      }
                      options={IAB_Categories.map((c) => ({
                        value: c,
                        label: c,
                      }))}
                    />
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="NEW_TAGS"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                </div>

                <div className="mt-5 w-full gap-5">
                  <div className="">
                    <div className="mb-1.5 block">
                      <label
                        htmlFor="NEW_CATEGORIES"
                        className="text-14 leading-20 font-medium text-gray-700"
                      >
                        Categories
                      </label>
                    </div>

                    <Select
                      mode="multiple"
                      id="NEW_CATEGORIES"
                      allowClear
                      style={{ width: "100%" }}
                      placeholder="Select Tags"
                      value={
                        values.NEW_CATEGORIES
                          ? values.NEW_CATEGORIES.split(", ").filter(Boolean)
                          : []
                      }
                      onChange={(selectedValues) =>
                        setFieldValue(
                          "NEW_CATEGORIES",
                          // @ts-ignore
                          selectedValues.join(", ")
                        )
                      }
                      options={IAB_Categories.map((c) => ({
                        value: c,
                        label: c,
                      }))}
                    />

                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="NEW_CATEGORIES"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                </div>

                <div className="mt-5 w-full gap-5">
                  <div>
                    <div className="mb-1.5 block">
                      <label
                        htmlFor="PUBLISHER_EMAIL"
                        className="text-14 leading-20 font-medium text-gray-700"
                      >
                        Publisher Contact E-Mail
                      </label>
                    </div>
                    <Field
                      id="VK"
                      name="PUBLISHER_EMAIL"
                      // @ts-ignore
                      value={values.PUBLISHER_EMAIL ?? "N/A"}
                      className="border-outline-2 min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 focus:border-gray-500"
                    />
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="PUBLISHER_EMAIL"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                </div>

                <div className="mt-5 w-full gap-5">
                  <div>
                    <div className="mb-1.5 block">
                      <label
                        htmlFor="PUBLISHER_REQUIREMENTS"
                        className="text-14 leading-20 font-medium text-gray-700"
                      >
                        Publisher Requirements
                      </label>
                    </div>
                    <Field
                      as="textarea"
                      id="VK"
                      name="PUBLISHER_REQUIREMENTS"
                      // @ts-ignore
                      value={values.PUBLISHER_REQUIREMENTS ?? "N/A"}
                      className="border-outline-2 min-h-[44px] w-full rounded-lg border border-1 px-[14px] text-[15px] text-gray-500 focus:border-gray-500"
                    />
                    <ErrorMessage
                      render={(m) => (
                        <div className="text-14 p-1 text-red-500">{t(m)}</div>
                      )}
                      name="PUBLISHER_REQUIREMENTS"
                      component="div"
                      className="text-14 p-1 text-red-500"
                    />
                  </div>
                </div>

                <div className="mt-5 flex gap-1 text-xs text-gray-500">
                  <div>⚠️</div>
                  <div>
                    <span className="font-bold">Warning:</span> Please write
                    grammatically and stylistically correct, and pay attention
                    to proper formatting. Product notes will be displayed to the
                    customer. Also provide both English and German version.
                  </div>
                </div>

                <div className="mt-5 w-full gap-5">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="PRODUCT_NOTE_ENGLISH"
                      className="text-14 leading-20 font-medium text-gray-700"
                    >
                      Product notes (English)
                    </label>
                  </div>
                  <BulletListEditor
                    items={values.PRODUCT_NOTE_ENGLISH}
                    onInputChange={(data) =>
                      setFieldValue("PRODUCT_NOTE_ENGLISH", data)
                    }
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{t(m)}</div>
                    )}
                    name="PRODUCT_NOTE_ENGLISH"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>

                <div className="mt-5 w-full gap-5">
                  <div className="mb-1.5 block">
                    <label
                      htmlFor="PRODUCT_NOTE_GERMAN"
                      className="text-14 leading-20 font-medium text-gray-700"
                    >
                      Product notes (German)
                    </label>
                  </div>
                  <BulletListEditor
                    items={values.PRODUCT_NOTE_GERMAN}
                    onInputChange={(data) =>
                      setFieldValue("PRODUCT_NOTE_GERMAN", data)
                    }
                  />
                  <ErrorMessage
                    render={(m) => (
                      <div className="text-14 p-1 text-red-500">{t(m)}</div>
                    )}
                    name="PRODUCT_NOTE_GERMAN"
                    component="div"
                    className="text-14 p-1 text-red-500"
                  />
                </div>

                <hr className="border-secondary mt-5 mb-10 h-[1px]" />

                <div className="grid w-full grid-cols-2 gap-3">
                  <button
                    disabled={isSubmitting}
                    onClick={props.onCancel as any}
                    className="bg-secondary h-[40px] min-h-[40px] w-full flex-1 rounded-md text-[15px] font-normal !text-[#667085] hover:opacity-70"
                  >
                    Cancel
                  </button>

                  <FormButton
                    type="submit"
                    className="h-[40px] min-h-[40px] w-full flex-1 rounded-md bg-[#4BC34B] text-[15px] font-semibold !text-white hover:opacity-70"
                    loading={isSubmitting}
                  >
                    Save Product
                  </FormButton>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </article>
    </DrawerModal>
  );
}
