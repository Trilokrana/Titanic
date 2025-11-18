"use client";
import Button from "@/components/Customized/Button";
import Input from "@/components/Customized/Input";
import InputSelect from "@/components/Customized/InputSelect";
import Modal from "@/components/Customized/Modal";
import { Tabs, message, Popconfirm } from "antd";
import { ErrorMessage, Field, Form, Formik } from "formik";
import useTranslation from "next-translate/useTranslation";
import generatePassword from "generate-password";
import Axios from "@/utils/axios";
import { useState } from "react";
import { IInternalUser } from "@/types/internal-accounts";

const departments = [
  "General",
  "Fulfillment",
  "Development",
  "Sales",
  "Marketing",
  "Others",
];

const accountTypes = ["INTERNAL", "EXTERNAL", "GUEST"];

interface UpdateInternalUserModalProps {
  user: IInternalUser | null;
  open: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export default function UpdateInternalUserModal({
  user,
  open,
  onClose,
  onUpdated,
}: UpdateInternalUserModalProps) {
  const { t } = useTranslation("global");
  const [resetting, setResetting] = useState(false);
  const [resettingMFA, setResettingMFA] = useState(false);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState("1");

  // --- Update user info ---
  const handleUpdate = async (values: any) => {
    try {
      const res = await Axios.post("/api/super-admin/update-internal-user", {
        ID: user?.ID,
        ...values,
      });
      if (res.data?.error) throw new Error(res.data.error);
      message.success("User information updated successfully!");
      onUpdated();
      onClose();
    } catch (err: any) {
      message.error(err.message || "Failed to update user");
    }
  };

  // --- Reset password ---
  const handleResetPassword = async () => {
    try {
      setResetting(true);
      const newPass =
        password ||
        generatePassword.generate({
          length: 12,
          numbers: true,
          uppercase: true,
          lowercase: true,
          symbols: false,
        });

      const res = await Axios.post("/api/super-admin/reset-internal-password", {
        USER_ID: user?.UUID,
        PASSWORD: newPass,
      });

      if (res.data?.error) throw new Error(res.data.error);
      message.success("Password reset successfully!");
      setPassword("");
      onUpdated();
      onClose();
    } catch (err: any) {
      message.error(err.message || "Failed to reset password");
    } finally {
      setResetting(false);
    }
  };

  // --- Reset MFA ---
  const handleResetMFA = async () => {
    try {
      setResettingMFA(true);
      const res = await Axios.post("/api/super-admin/reset-internal-mfa", {
        USER_ID: user?.UUID,
      });
      if (res.data?.error) throw new Error(res.data.error);
      message.success("MFA reset successfully!");
      onUpdated();
      onClose();
    } catch (err: any) {
      message.error(err.message || "Failed to reset MFA");
    } finally {
      setResettingMFA(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={false}
      title={`Update User: ${user?.FNAME || ""} ${user?.LNAME || ""}`}
    >
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          { key: "1", label: "General" },
          { key: "2", label: "Security" },
        ]}
      />

      {/* ---------------------- GENERAL TAB ---------------------- */}
      {activeTab === "1" && (
        <Formik
          enableReinitialize
          initialValues={{
            EMAIL: user?.EMAIL || "",
            FNAME: user?.FNAME || "",
            LNAME: user?.LNAME || "",
            DEPARTMENT: user?.DEPARTMENT || "",
            TYPE: user?.TYPE || "INTERNAL",
          }}
          onSubmit={handleUpdate}
        >
          {({ setFieldValue, isSubmitting }) => (
            <Form>
              <div className="grid grid-cols-2 gap-[12px] mt-[12px]">
                <div className="col-span-2">
                  <label className="mb-1.5 block text-14 text-gray-700 font-semibold">
                    Email
                  </label>
                  <Field
                    as={Input}
                    name="EMAIL"
                    placeholder="Email"
                    variant="outlined"
                    disabled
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
                    onChange={(val: any) => setFieldValue("DEPARTMENT", val)}
                  >
                    {departments.map((d) => (
                      <InputSelect.Option key={d} value={d}>
                        {d}
                      </InputSelect.Option>
                    ))}
                  </Field>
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
                      <InputSelect.Option key={t} value={t}>
                        {t}
                      </InputSelect.Option>
                    ))}
                  </Field>
                </div>
              </div>

              <div className="mt-[24px] flex items-center gap-[12px]">
                <Button
                  $color="#F5F8FA"
                  type="primary"
                  className="flex-1 h-[44px] text-gray-700"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  htmlType="submit"
                  $color="#1A73E8"
                  type="primary"
                  className="flex-1 h-[44px] !shadow-none"
                  loading={isSubmitting}
                >
                  Save Changes
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      )}

      {/* ---------------------- SECURITY TAB ---------------------- */}
      {activeTab === "2" && (
        <div className="mt-[12px]">
          <label className="block mb-1.5 text-14 text-gray-700 font-semibold">
            New Password
          </label>
          <div className="flex gap-[8px] mb-4">
            <Input.Password
              size="large"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              variant="outlined"
              className="flex-1"
            />
            <Button
              size="large"
              onClick={() =>
                setPassword(
                  generatePassword.generate({
                    length: 12,
                    numbers: true,
                    uppercase: true,
                    lowercase: true,
                    symbols: false,
                  })
                )
              }
            >
              Generate
            </Button>
          </div>

          <Popconfirm
            title="Reset Password?"
            description="This will replace the user's current password."
            okText="Confirm"
            okType="danger"
            cancelText="Cancel"
            onConfirm={handleResetPassword}
          >
            <Button
              type="primary"
              $color="#1A73E8"
              className="w-full h-[44px] !shadow-none"
              loading={resetting}
            >
              Reset Password
            </Button>
          </Popconfirm>

          <div className="mt-3">
            <Popconfirm
              title="Reset MFA?"
              description="This will remove the user's MFA enrollment."
              okText="Confirm"
              okType="danger"
              cancelText="Cancel"
              onConfirm={handleResetMFA}
            >
              <Button
                className="w-full h-[44px] text-gray-700"
                loading={resettingMFA}
              >
                Reset MFA
              </Button>
            </Popconfirm>
          </div>
        </div>
      )}
    </Modal>
  );
}
