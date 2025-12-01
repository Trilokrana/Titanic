"use client";

import { useSearchParams } from "next/navigation";
import ProjectDetailView from "../data/ProjectDetailView";
import ProjectsListView from "../data/ProjectsListView";
export default function ProjectsDataPage() {
    const searchParams = useSearchParams();
    const projectId = searchParams.get("project");

    return (
        <div>
            {projectId ? (
                <ProjectDetailView />
            ) : (
                <ProjectsListView />
            )}
        </div>
    );
}