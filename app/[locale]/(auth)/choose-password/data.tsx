"use client";
import ChoosePassword from "@/components/Auth/Signup/ChoosePassword";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import { RegisterSteps } from "@/data/auth-steps";
import { useState, useEffect } from "react";
import { useShared } from "@/context/SharedContext";
import { useRouter } from "@/i18n/routing";

export default function register() {
  const [stepIndex] = useState(0);
  const { user } = useShared();
  const router = useRouter();

  // Redirect team members to team member password page
  useEffect(() => {
    if (user?.email && user?.user_metadata?.isTeamMember && user?.user_metadata?.teamId) {
      router.replace("/choose-member-password");
    }
  }, [user, router]);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <Stepper activeIndex={0}>
        <ChoosePassword />
      </Stepper>
    </AuthLayout>
  );
}
