"use client";

import Modal from "@/components/Customized/Modal";
import Input from "@/components/Customized/Input";
import Select from "@/components/Customized/Select";
import { useTranslations } from "next-intl";
import { useState, useEffect } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { inviteTeamMemberSchema } from "@/schema/team";
import Axios from "@/utils/axios";
import { useMessage } from "@/hooks/useMessage";
import { ModalProps, Tooltip, Spin, Empty } from "antd";
import { InfoCircleIcon } from "@/components/Icons";
import { ICustomerProject } from "@/types/project";
import { useShared } from "@/context/SharedContext";

interface InviteTeamMemberModalProps extends ModalProps {
  teamId: string;
  onSuccess: () => void;
}

export default function InviteTeamMemberModal({
  teamId,
  onSuccess,
  ...props
}: InviteTeamMemberModalProps) {
  const t = useTranslations("Team");
  const message = useMessage();
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<ICustomerProject[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [debouncedSearchVal, setDebouncedSearchVal] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchVal(searchVal);
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [searchVal]);

  useEffect(() => {
    if (props.open) {
      fetchProjects();
    }
  }, [props.open, debouncedSearchVal]);

  const fetchProjects = async () => {
    try {
      setProjectsLoading(true);
      const resp = await Axios.post("/api/v2/projects/get-projects", {
        archived: false,
        search: debouncedSearchVal,
      });
      if (resp?.data?.data?.length) {
        setProjects(resp.data.data);
      } else {
        setProjects([]);
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setProjectsLoading(false);
    }
  };

  const handleSubmit = async (values: {
    fname: string;
    lname: string;
    email: string;
    role: string;
    projects?: string[];
  }) => {
    try {
      setLoading(true);
      await Axios.post("/api/v2/teams/invite-member", {
        teamId,
        fname: values.fname,
        lname: values.lname,
        email: values.email,
        role: values.role,
        projects: values.role === "ADMIN" ? [] : values.projects || [],
      });
      message.success(t("inviteSuccess"));
      onSuccess();
      // @ts-ignore
      props.onCancel?.();
    } catch (error: any) {
      message.error(
        error.response?.data?.message || error.message || t("inviteError")
      );
    } finally {
      setLoading(false);
    }
  };

  // Get current user role to filter options
  const { customer } = useShared();
  const currentUserRole = customer?.MEMBER_ROLE || customer?.ACTIVE_ORG_ROLE;
  const isAdmin = currentUserRole?.toUpperCase() === "ADMIN";

  const roleOptions = [
    {
      label: "ADMIN",
      value: "ADMIN",
      description: t("roleDescriptions.admin"),
      disabled: isAdmin, // Admin can't invite admins
    },
    {
      label: "MANAGER",
      value: "MANAGER",
      description: t("roleDescriptions.manager"),
    },
    {
      label: "VIEWER",
      value: "VIEWER",
      description: t("roleDescriptions.viewer"),
    },
  ];

  const getRoleDescription = (role: string) => {
    return roleOptions.find((r) => r.value === role)?.description || "";
  };

  return (
    <Formik
      initialValues={{
        fname: "",
        lname: "",
        email: "",
        role: "",
        projects: [] as string[],
      }}
      validationSchema={inviteTeamMemberSchema}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      {({ isValid, dirty, resetForm, values, setFieldValue, validateForm }) => {
        const projectOptions = (projects || []).map((p) => ({
          label: p.PROJECT,
          value: p.PROJECT,
        }));

        const showProjectsField =
          values.role === "MANAGER" || values.role === "VIEWER";
        const allProjectsSelected =
          projectOptions.length > 0 &&
          values.projects &&
          values.projects.length === projectOptions.length;

        const handleSelectAll = () => {
          if (allProjectsSelected) {
            setFieldValue("projects", []);
          } else {
            setFieldValue(
              "projects",
              projectOptions.map((p) => p.value)
            );
          }
        };

        return (
          <Modal
            {...props}
            title={t("inviteModalTitle")}
            width={600}
            maskClosable={false}
            okText={t("inviteButton")}
            cancelText={t("cancel")}
            okButtonProps={{
              loading,
              disabled: !isValid || !dirty || loading,
            }}
            onOk={() => {
              const form: any = document.getElementById("invite-member-form");
              if (form) {
                form.dispatchEvent(
                  new Event("submit", { bubbles: true, cancelable: true })
                );
              }
            }}
            onCancel={(e) => {
              resetForm();
              // @ts-ignore
              props.onCancel?.(e);
            }}
          >
            <Form id="invite-member-form">
              <div className="space-y-4">
                {/* First Name */}
                <div>
                  <label className="block text-14 font-medium text-content mb-2">
                    {t("inviteForm.fname")}
                  </label>
                  <Field
                    as={Input}
                    name="fname"
                    placeholder={t("inviteForm.fnamePlaceholder")}
                  />
                  <ErrorMessage
                    name="fname"
                    component="div"
                    className="text-12 text-red-500 mt-1"
                  />
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-14 font-medium text-content mb-2">
                    {t("inviteForm.lname")}
                  </label>
                  <Field
                    as={Input}
                    name="lname"
                    placeholder={t("inviteForm.lnamePlaceholder")}
                  />
                  <ErrorMessage
                    name="lname"
                    component="div"
                    className="text-12 text-red-500 mt-1"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-14 font-medium text-content mb-2">
                    {t("inviteForm.email")}
                  </label>
                  <Field
                    as={Input}
                    name="email"
                    type="email"
                    placeholder={t("inviteForm.emailPlaceholder")}
                  />
                  <ErrorMessage
                    name="email"
                    component="div"
                    className="text-12 text-red-500 mt-1"
                  />
                </div>

                {/* Role */}
                <div>
                  <label className="block text-14 font-medium text-content mb-2">
                    {t("inviteForm.role")}
                  </label>
                  <Field name="role">
                    {({ field, form }: any) => (
                      <>
                        <Select
                          value={field.value?.length ? field.value : null}
                          placeholder={t("inviteForm.rolePlaceholder")}
                          options={roleOptions.map((r) => ({
                            label: r.label,
                            value: r.value,
                            disabled: r.disabled || false,
                          }))}
                          onChange={async (value) => {
                            form.setFieldValue("role", value);
                            if (value === "ADMIN") {
                              form.setFieldValue("projects", []);
                              form.setFieldTouched("projects", false);
                            }
                            // Trigger validation after role change using outer scope validateForm
                            setTimeout(() => {
                              validateForm();
                            }, 0);
                          }}
                          style={{ width: "100%" }}
                          className="w-full"
                        />
                        {field.value && (
                          <div className="mt-2 p-2 bg-gray-50 rounded-md">
                            <p className="text-12 text-gray-600">
                              {getRoleDescription(field.value)}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </Field>
                  <ErrorMessage
                    name="role"
                    component="div"
                    className="text-12 text-red-500 mt-1"
                  />
                </div>

                {/* Projects - Conditional */}
                {showProjectsField && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <label className="block text-14 font-medium text-content">
                        {t("inviteForm.projects")}
                      </label>
                      <Tooltip title={t("inviteForm.projectsTooltip")}>
                        <InfoCircleIcon className="h-4 w-4 text-gray-400 cursor-help" />
                      </Tooltip>
                    </div>
                    {projectOptions.length > 0 && (
                      <div className="flex items-center gap-2 mb-2">
                        <button
                          type="button"
                          onClick={handleSelectAll}
                          className="text-12 text-[#3E4FEA] hover:text-[#2B3DB8] font-medium"
                        >
                          {allProjectsSelected
                            ? t("inviteForm.deselectAll")
                            : t("inviteForm.selectAll")}
                        </button>
                      </div>
                    )}
                    <Field name="projects">
                      {({ field, form }: any) => (
                        <Select
                          mode="multiple"
                          showSearch
                          size="large"
                          placeholder={t("inviteForm.projectsPlaceholder")}
                          options={projectOptions}
                          value={field.value || []}
                          onChange={(val) =>
                            form.setFieldValue(
                              "projects",
                              val && Array.isArray(val) && val.length > 0
                                ? val
                                : []
                            )
                          }
                          onSearch={setSearchVal}
                          filterOption={false}
                          loading={projectsLoading}
                          notFoundContent={
                            projectsLoading ? (
                              <div className="flex justify-center py-2">
                                <Spin size="small" />
                              </div>
                            ) : (
                              <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description={t("inviteForm.noProjects")}
                              />
                            )
                          }
                          style={{ width: "100%" }}
                          className="w-full text-[14px]!"
                          maxTagCount="responsive"
                        />
                      )}
                    </Field>
                    <ErrorMessage
                      name="projects"
                      component="div"
                      className="text-12 text-red-500 mt-1"
                    />
                  </div>
                )}
              </div>
            </Form>
          </Modal>
        );
      }}
    </Formik>
  );
}
