import { CheckIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import Axios from "@/utils/axios";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useState, useEffect } from "react";
import FormButton from "../../Customized/FormButton";
import { useMessage } from "@/hooks/useMessage";
import * as Yup from "yup";

const acceptInviteSchema = Yup.object().shape({
  acceptTerms: Yup.boolean()
    .oneOf([true], "You must accept the terms to continue")
    .required("You must accept the terms to continue"),
});

export default function AcceptInvite() {
  const t = useTranslations("Register");
  const message = useMessage();

  const { user } = useShared();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Check if user is a team member
  useEffect(() => {
    if (user?.user_metadata?.isTeamMember && user?.user_metadata?.teamId) {
      // User is a team member, we're on the right page
    } else if (user?.email && !user?.user_metadata?.isTeamMember) {
      // Not a team member, redirect to regular flow
      router.push("/choose-password");
    }
  }, [user, router]);

  const handleAcceptInvite = async ({ acceptTerms }: any) => {
    if (!!!user?.email) {
      message.error("Session expired!");
      return router.push("/register");
    }

    if (!user?.user_metadata?.isTeamMember || !user?.user_metadata?.teamId) {
      message.error("Invalid team member session!");
      return router.push("/register");
    }

    setLoading(true);
    try {
      let res = await Axios.post("/api/v2/teams/accept-invite", {
        teamId: user.user_metadata.teamId,
      });

      if (res.data?.success) {
        message.success("Invitation accepted successfully!");
        // Force full page reload to refresh customer data and redirect logic
        window.location.href = "/dashboard";
      } else {
        message.error(res.data?.message || "Failed to accept invitation");
      }
    } catch (error: any) {
      message.error(
        error.response?.data?.message || "An error occurred while accepting invitation"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="bg-secondary flex h-[56px] w-[56px] items-center justify-center rounded-lg">
        <CheckIcon className="h-[28px] w-[28px]" />
      </div>

      <div className="text-content mt-8 text-[30px] leading-[38px] font-semibold">
        Accept Team Invitation
      </div>
      <div className="text-16 text-content mt-3 mb-8 leading-5 text-center max-w-[400px]">
        You've been invited to join a team. Accept the invitation to get started.
      </div>

      <Formik
        initialValues={{ acceptTerms: false }}
        validationSchema={acceptInviteSchema}
        onSubmit={handleAcceptInvite}
      >
        {({ isSubmitting, values }) => (
          <Form className="w-full">
            <div className="mt-8 mb-6 flex items-start">
              <Field
                type="checkbox"
                name="acceptTerms"
                className="!mt-1 ml-0.5 rounded border-gray-300"
              />
              <span className="text-12 text-content w-[360px] pl-3 leading-5 font-medium whitespace-pre-wrap">
                I accept the team invitation and agree to the terms and conditions
              </span>
            </div>
            <ErrorMessage
              name="acceptTerms"
              component="div"
              className="text-14 p-1 text-red-500 mb-4"
            />

            <FormButton
              loading={loading || isSubmitting}
              type="submit"
              disabled={!values.acceptTerms}
              className="text-14 !bg-primary mt-4 flex h-[40px] w-full items-center justify-center rounded-lg font-semibold text-white! disabled:opacity-70"
            >
              Accept Invitation
            </FormButton>
          </Form>
        )}
      </Formik>
    </div>
  );
}
