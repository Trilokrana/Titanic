"use client";
import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import InputSelect from "@/components/Customized/InputSelect";
import Modal from "@/components/Customized/Modal";
import { AdminCreateIntAccSchema } from "@/schema/admin";
import { message, ModalProps, Select, Steps, Tree, Spin } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
import generatePassword from "generate-password";
import Axios from "@/utils/axios";
import { useEffect, useState } from "react";
import { SuccessIllutstration } from "@/components/Customized/Illustrations";
import { CopyTwoTone } from "@ant-design/icons";
import copy from "copy-to-clipboard";

const departments = [
  "General",
  "Fulfillment",
  "Development",
  "Sales",
  "Marketing",
  "Others",
];

const accountTypes = ["INTERNAL", "EXTERNAL", "GUEST"];

interface CreateIntAccModalProps extends ModalProps {
  onCreate: () => void;
}

export default function CreateIntAccModal({
  onCreate,
  ...props
}: CreateIntAccModalProps) {
  const { t } = useTranslation("global");
  const [step, setStep] = useState<1 | 2>(1);
  const [permissionsTree, setPermissionsTree] = useState<any[]>([]);
  const [loadingPerms, setLoadingPerms] = useState(false);
  const [created, setCreated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // --- Normalize labels ---
  const normalizeLabel = (text: string) =>
    text
      ? text
          .replace(/_/g, " ")
          .toLowerCase()
          .replace(/\b\w/g, (c) => c.toUpperCase())
      : "";

  // --- Fetch permissions when entering step 2 ---
  useEffect(() => {
    if (step === 2) {
      setLoadingPerms(true);
      Axios.get("/api/super-admin/get-permissions")
        .then((res) => {
          const rows = res.data?.data || [];
          const grouped = rows.reduce((acc: any, row: any) => {
            const module = row.MODULE;
            const submodule = row.SUBMODULE;
            const action = row.ACTION;
            if (!acc[module]) acc[module] = {};
            if (submodule) {
              if (!acc[module][submodule]) acc[module][submodule] = [];
              acc[module][submodule].push(action);
            } else {
              if (!acc[module]["__root__"]) acc[module]["__root__"] = [];
              acc[module]["__root__"].push(action);
            }
            return acc;
          }, {});

          const treeData = Object.keys(grouped).map((module) => ({
            title: normalizeLabel(module),
            key: module,
            value: module,
            children: Object.keys(grouped[module]).map((sub) => ({
              title: sub !== "__root__" ? normalizeLabel(sub) : "General",
              key: `${module}-${sub}`,
              value: `${module}-${sub}`,
              children: grouped[module][sub].map((a: string) => ({
                title: normalizeLabel(a),
                key: `${module}-${sub}-${a}`,
                value: `${module}-${sub}-${a}`,
              })),
            })),
          }));

          setPermissionsTree(treeData);
        })
        .catch(() => message.error("Error fetching permissions"))
        .finally(() => setLoadingPerms(false));
    }
  }, [step]);

  // --- Create user ---
  const handleSubmit = async (values: any) => {
    let resp = await Axios.post(
      "/api/super-admin/create-internal-account",
      values
    );
    if (resp.data?.error) {
      return message.error(resp.data?.error ?? resp.data?.message);
    }
    setCreated(true);
    setEmail(values.EMAIL);
    setPassword(values.PASSWORD);
    onCreate();
  };

  return (
    <Modal
      {...props}
      footer={false}
      onCancel={() => {
        setStep(1);
        setCreated(false);
        setEmail("");
        setPassword("");
        // @ts-ignore
        props?.onCancel?.();
      }}
      closeIcon={
        <svg width={24} height={24} viewBox="0 0 24 24" fill="none">
          <path
            d="M18 6L6 18M6 6L18 18"
            stroke="#98A2B3"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      }
    >
      <div className="text-[#475467]">
        <div className="text-18 leading-[28px] font-semibold">
          {t("Create Internal Account")}
        </div>
        <div className="mt-[4px] text-14 text-[#718096] leading-[20px] font-normal">
          {t("Setup a new internal account through below")}
        </div>
      </div>

      {!created && (
        <div className="mt-5 mb-6">
          <Steps
            current={step - 1}
            size="small"
            items={[{ title: "General Info" }, { title: "Permissions" }]}
          />
        </div>
      )}

      {/* ✅ Success View */}
      {created ? (
        <div className="py-10 flex flex-col items-center text-center">
          <SuccessIllutstration />
          <div className="mt-3 mb-2 text-18 font-semibold">Account Created</div>
          <div className="w-4/5 text-gray-600">
            Share these credentials with the user. The password cannot be viewed
            later.
          </div>

          <div className="w-[260px] px-5 py-3 mt-5 text-16 font-medium rounded-lg border text-left">
            <div className="mb-3 flex items-center gap-[8px]">
              <div className="flex-1">Email:</div>
              <div>{email}</div>
              <CopyTwoTone
                className="cursor-pointer"
                onClick={() => {
                  copy(email);
                  message.success("Copied Email!");
                }}
              />
            </div>
            <div className="flex items-center gap-[8px]">
              <div className="flex-1">Password:</div>
              <div>{password?.split("").map(() => "*")}</div>
              <CopyTwoTone
                className="cursor-pointer"
                onClick={() => {
                  copy(password);
                  message.success("Copied Password!");
                }}
              />
            </div>
          </div>
        </div>
      ) : (
        <Formik
          initialValues={{
            EMAIL: "",
            PASSWORD: "",
            FNAME: "",
            LNAME: "",
            DEPARTMENT: "",
            TYPE: "",
            PERMISSIONS: [],
          }}
          validationSchema={step === 1 ? AdminCreateIntAccSchema : undefined}
          onSubmit={async (values, { setSubmitting }) => {
            if (step === 1) {
              setStep(2);
              setSubmitting(false);
            } else {
              await handleSubmit(values);
              setSubmitting(false);
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => (
            <Form>
              {/* Step 1 */}
              {step === 1 && (
                <>
                  <div className="grid grid-cols-2 gap-[12px] mt-[24px]">
                    <div className="col-span-2">
                      <label className="mb-1.5 block text-14 text-gray-700 font-semibold">
                        Email
                      </label>
                      <Field
                        as={Input}
                        name="EMAIL"
                        placeholder="Email"
                        variant="outlined"
                      />
                      <ErrorMessage
                        name="EMAIL"
                        component="div"
                        className="text-red-500 text-14 p-1"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="mb-1.5 block text-14 text-gray-700 font-semibold">
                        Password
                      </label>
                      <div className="flex gap-[8px]">
                        <Field
                          as={Input.Password}
                          size="large"
                          name="PASSWORD"
                          placeholder="Password"
                          variant="outlined"
                          className="flex-1"
                        />
                        <Button
                          size="large"
                          onClick={() =>
                            setFieldValue(
                              "PASSWORD",
                              generatePassword.generate({
                                length: 12,
                                numbers: true,
                                uppercase: true,
                                lowercase: true,
                                symbols: true,
                                strict: true,
                              })
                            )
                          }
                        >
                          Generate
                        </Button>
                      </div>
                      <ErrorMessage
                        name="PASSWORD"
                        component="div"
                        className="text-red-500 text-14 p-1"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-14 text-gray-700 font-semibold">
                        First Name
                      </label>
                      <Field
                        as={Input}
                        name="FNAME"
                        placeholder="First Name"
                        variant="outlined"
                      />
                      <ErrorMessage
                        name="FNAME"
                        component="div"
                        className="text-red-500 text-14 p-1"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-14 text-gray-700 font-semibold">
                        Last Name
                      </label>
                      <Field
                        as={Input}
                        name="LNAME"
                        placeholder="Last Name"
                        variant="outlined"
                      />
                      <ErrorMessage
                        name="LNAME"
                        component="div"
                        className="text-red-500 text-14 p-1"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="mb-1.5 block text-14 text-gray-700 font-semibold">
                        Department / Team
                      </label>
                      <Field
                        as={InputSelect}
                        name="DEPARTMENT"
                        className="border border-[#eaecf0] rounded-[8px]"
                        placeholder="Select Department"
                        onChange={(val: any) =>
                          setFieldValue("DEPARTMENT", val)
                        }
                      >
                        {departments.map((d) => (
                          <Select.Option key={d} value={d}>
                            {d}
                          </Select.Option>
                        ))}
                      </Field>
                      <ErrorMessage
                        name="DEPARTMENT"
                        component="div"
                        className="text-red-500 text-14 p-1"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="mb-1.5 block text-14 text-gray-700 font-semibold">
                        Account Type
                      </label>
                      <Field
                        as={InputSelect}
                        name="TYPE"
                        className="border border-[#eaecf0] rounded-[8px]"
                        placeholder="Select Account Type"
                        onChange={(val: any) => setFieldValue("TYPE", val)}
                      >
                        {accountTypes.map((t) => (
                          <Select.Option key={t} value={t}>
                            {t}
                          </Select.Option>
                        ))}
                      </Field>
                      <ErrorMessage
                        name="TYPE"
                        component="div"
                        className="text-red-500 text-14 p-1"
                      />
                    </div>
                  </div>

                  <div className="mt-[24px] flex items-center gap-[12px]">
                    <Button
                      $color="#F5F8FA"
                      type="primary"
                      className="flex-1 h-[48px] !text-[#475467]"
                      // @ts-ignore
                      onClick={() => props?.onCancel?.()}
                    >
                      {t("Cancel")}
                    </Button>
                    <Button
                      htmlType="submit"
                      $color="#1A73E8"
                      type="primary"
                      className="flex-1 h-[48px]"
                    >
                      Next
                    </Button>
                  </div>
                </>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <>
                  {loadingPerms ? (
                    <Spin className="flex justify-center my-8" />
                  ) : (
                    <div className="max-h-[400px] overflow-y-auto border border-gray-200 rounded-lg p-3 bg-[#FAFBFC]">
                      <Tree
                        checkable
                        showLine={{ showLeafIcon: false }}
                        defaultExpandAll
                        selectable={false}
                        className="[&_.ant-tree-treenode]:py-1"
                        checkedKeys={values.PERMISSIONS}
                        onCheck={(arr) => setFieldValue("PERMISSIONS", arr)}
                        treeData={permissionsTree}
                      />
                    </div>
                  )}

                  <div className="mt-5 flex gap-3">
                    <Button
                      $color="#F5F8FA"
                      type="primary"
                      className="flex-1 h-[48px] text-gray-700"
                      onClick={() => setStep(1)}
                    >
                      Back
                    </Button>
                    <Button
                      htmlType="submit"
                      loading={isSubmitting}
                      $color="#1A73E8"
                      type="primary"
                      className="flex-1 h-[48px]"
                    >
                      Create Account
                    </Button>
                  </div>
                </>
              )}
            </Form>
          )}
        </Formik>
      )}
    </Modal>
  );
}
