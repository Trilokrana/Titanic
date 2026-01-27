"use client";
import ChooseMemberPassword from "@/components/Auth/Signup/ChooseMemberPassword";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import { TeamMemberSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function register() {
  const [stepIndex] = useState(0);

  return (
    <AuthLayout stepIndex={stepIndex} steps={TeamMemberSteps}>
      <Stepper activeIndex={0}>
        <ChooseMemberPassword />
      </Stepper>
    </AuthLayout>
  );
}
