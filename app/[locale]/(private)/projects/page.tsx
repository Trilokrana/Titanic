import { Metadata } from "next";
import React from "react";
import Projects from "./data";

export const metadata: Metadata = {
  title: "Projects",
  alternates: {
    canonical: "/projects",
  },
};

export default function ProjectsDataPage() {
  return <Projects />;
}
