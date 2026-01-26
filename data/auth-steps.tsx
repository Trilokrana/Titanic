import {
  MailIcon,
  PasswordIcon,
  SearchIconWIthBars,
  StarsIcon,
  UserIcon2,
} from "@/components/Icons";
import {
  AcademicCapIcon,
  AdjustmentsHorizontalIcon,
  BanknotesIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";

export const RegisterSteps = [
  {
    title: "Register",
    subTitle: "Create an account",
    icon: <UserIcon2 />,
  },
  // {
  //   title: "Confirm email",
  //   subTitle: "Click on the link in the email",
  //   icon: <MailIcon stroke="#344054" className="h-[24px] w-[24px]" />,
  // },
  // {
  //   title: "Choose password",
  //   subTitle: "Choose a strong password",
  //   icon: <PasswordIcon />,
  // },
  {
    title: "Company information",
    subTitle: "Please complete the information",
    icon: <StarsIcon />,
  },
  // {
  //   title: "Personal information",
  //   subTitle: "Please complete the information",
  //   icon: <StarsIcon />,
  // },
  // {
  //   title: "Select industry",
  //   subTitle: "Choose what applies to you",
  //   icon: <SearchIconWIthBars />,
  // },
  // {
  //   title: "Select budget",
  //   subTitle: "Monthly Marketing Budget",
  //   icon: <BanknotesIcon className="h-[24px] w-[24px]" />,
  // },
  {
    title: "SEO Experience",
    subTitle: "Your SEO expertise",
    icon: <AcademicCapIcon className="h-[24px] w-[24px]" />,
  },
  {
    title: "Interests",
    subTitle: "Services you are interested in",
    icon: <AdjustmentsHorizontalIcon className="h-[24px] w-[24px]" />,
  },
  {
    title: "Done",
    subTitle: "Registration is now complete",
    icon: <CheckIcon className="h-[24px] w-[24px]" />,
  },
];

export const ResetPasswordSteps = [
  {
    title: "Reset password",
    subTitle: "Enter your mail",
    icon: <PasswordIcon />,
  },
  {
    title: "Confirm email",
    subTitle: "Click on the link in the email",
    icon: <MailIcon stroke="#344054" className="h-[24px] w-[24px]" />,
  },
  {
    title: "Choose new password",
    subTitle: "Choose a secure password",
    icon: <StarsIcon />,
  },
];

export const TeamMemberSteps = [
  {
    title: "Choose password",
    subTitle: "Choose a strong password",
    icon: <PasswordIcon />,
  },
  {
    title: "Accept invite",
    subTitle: "Complete your team invitation",
    icon: <CheckIcon className="h-[24px] w-[24px]" />,
  },
];
