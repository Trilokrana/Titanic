import { ProjectColorfulIcon, XIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { IProduct } from "@/types/product";
import Axios from "@/utils/axios";
import { Checkbox, message } from "antd";
import { ModalProps, ToggleSwitch } from "flowbite-react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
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
  const { t } = useTranslation("global");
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
    <DrawerModal open={props.show} onClose={props.onClose}>
      <article className="py-8 px-10 bg-white rounded-md relative w-full max-w-[695px] pb-10 flex flex-col overflow-y-auto h-full">
        <header className="flex items-center">
          <ProjectColorfulIcon className="h-[40px] w-[40px]" />

          <div className="flex-1 ml-5 font-medium text-content">
            <div className="text-20 leading-[30px]">
              Settings: <span className="font-semibold">{product.DOMAIN}</span>
            </div>
          </div>

          <div className="flex pr-4">
            <ToggleSwitch
              label="Available"
              checked={available}
              onChange={setAvailable}
            />
          </div>

          <button
            onClick={props.onClose}
            className="h-[32px] w-[32px] rounded-md flex justify-center items-center text-content text-16 font-medium bg-secondary hover:opacity-70"
          >
            <XIcon className="h-[16px] w-[16px] text-primary" />
          </button>
        </header>

        <hr className="h-[1px] mt-6 border-secondary" />
        {props.show && (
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
                        className="text-14 leading-20 text-gray-700 font-medium"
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
                      className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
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
                          className="text-14 leading-20 text-gray-700 font-medium"
                        >
                          {field.label}
                        </label>
                      </div>
                      <Field
                        id="VK"
                        name={field.key}
                        // @ts-ignore
                        value={values[field.key] ?? "N/A"}
                        className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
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
                          className="text-14 leading-20 text-gray-700 font-medium"
                        >
                          {field.label}
                        </label>
                      </div>
                      <Field
                        id={field.key}
                        name={field.key}
                        // @ts-ignore
                        value={values[field.key] ?? "N/A"}
                        className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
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
                        className="text-14 leading-20 text-gray-700 font-medium"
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
                        className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                      />
                      <div className="absolute inset-y-0 right-2 flex items-center text-sm text-green-500 pointer-events-none">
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
                        className="text-14 leading-20 text-gray-700 font-medium"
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
                        className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
                      />
                      <div className="absolute inset-y-0 right-2 flex items-center text-sm text-green-500 pointer-events-none">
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
                        className="text-14 leading-20 text-gray-700 font-medium"
                      >
                        Link Type
                      </label>
                    </div>
                    <Select
                      id="LINK_TYPE"
                      placeholder="Enter discount"
                      value={values["LINK_TYPE"] ?? "N/A"}
                      className="min-h-[44px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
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
                        className="text-14 leading-20 text-gray-700 font-medium"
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
                        className="text-14 leading-20 text-gray-700 font-medium"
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
                        className="text-14 leading-20 text-gray-700 font-medium"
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
                        className="text-14 leading-20 text-gray-700 font-medium"
                      >
                        Publisher Contact E-Mail
                      </label>
                    </div>
                    <Field
                      id="VK"
                      name="PUBLISHER_EMAIL"
                      // @ts-ignore
                      value={values.PUBLISHER_EMAIL ?? "N/A"}
                      className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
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
                        className="text-14 leading-20 text-gray-700 font-medium"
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
                      className="min-h-[44px] px-[14px] w-full rounded-lg border border-1 border-outline-2 text-[15px] text-gray-500 focus:border-gray-500"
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

                <div className="text-xs text-gray-500 mt-5 flex gap-1">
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
                      className="text-14 leading-20 text-gray-700 font-medium"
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
                      className="text-14 leading-20 text-gray-700 font-medium"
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

                <hr className="h-[1px] mt-5 mb-10 border-secondary" />

                <div className="w-full grid grid-cols-2 gap-3">
                  <button
                    disabled={isSubmitting}
                    onClick={props.onClose}
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-secondary text-[#667085] font-normal rounded-md hover:opacity-70"
                  >
                    Cancel
                  </button>

                  <FormButton
                    type="submit"
                    className="text-[15px] w-full min-h-[40px] h-[40px] flex-1 bg-[#4BC34B] font-semibold rounded-md text-white hover:opacity-70"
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
