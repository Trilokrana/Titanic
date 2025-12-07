"use client";
import PersonalInformation from "@/components/Auth/Signup/PersonalInformation";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import { RegisterSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function register() {
  const [stepIndex] = useState(1);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <Stepper activeIndex={0}>
        <PersonalInformation />
      </Stepper>
    </AuthLayout>
  );
}
