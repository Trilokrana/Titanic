"use client";
import AcceptInvite from "@/components/Auth/Signup/AcceptInvite";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import { TeamMemberSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function AcceptInvitePage() {
  const [stepIndex] = useState(1);

  return (
    <AuthLayout stepIndex={stepIndex} steps={TeamMemberSteps}>
      <Stepper activeIndex={0}>
        <AcceptInvite />
      </Stepper>
    </AuthLayout>
  );
}
