"use client";
import Register from "@/components/Auth/Signup/Register";
import Stepper from "@/components/Customized/Stepper";
import AuthLayout from "@/components/Layout/MainLayouts/AuthLayout";
import { RegisterSteps } from "@/data/auth-steps";
import { useState } from "react";

export default function register() {
  const [stepIndex] = useState(0);

  return (
    <AuthLayout stepIndex={stepIndex} steps={RegisterSteps}>
      <Stepper activeIndex={stepIndex}>
        <Register />
      </Stepper>
    </AuthLayout>
  );
}
