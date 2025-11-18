'use client'
import SendResetLink from '@/components/Auth/SignIn/SendResetLink'
import Stepper from '@/components/Customized/Stepper'
import AuthLayout from '@/components/Layout/MainLayouts/AuthLayout'
import BasicMeta from '@/components/Others/BasicMeta'
import { ResetPasswordSteps } from '@/data/auth-steps'
import React, { useState } from 'react'


export default function register() {
      const [stepIndex] = useState(0);
  return (
   <AuthLayout stepIndex={stepIndex} steps={ResetPasswordSteps}>
      <BasicMeta title="Send Reset Link" />

      <Stepper activeIndex={stepIndex}>
        <SendResetLink />
      </Stepper>
    </AuthLayout>
  )
}


