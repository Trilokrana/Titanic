import React from "react";
import { ICustomerProject } from "@/types/project";
import Image from "next/image";
import { useRouter } from "@/i18n/routing";

type ProjectsTableProps = {
  projects: ICustomerProject[];
};

const ProjectsTable: React.FC<ProjectsTableProps> = ({ projects }) => {
  const router = useRouter();

  return (
    <div className="overflow-x-auto bg-white -mt-3">
      <table className="min-w-full divide-y border-b">
        <thead className="text-content">
          <tr>
            <th className="px-8 py-4 text-left text-[13px] font-medium text-[#475467bf]">Project Icon</th>
            <th className="px-8 py-4 text-left text-[13px] font-medium text-[#475467bf]">Project Name</th>
            <th className="px-8 py-4 text-center text-[13px] font-medium text-[#475467bf]">Favorites</th>
            <th className="px-8 py-4 text-center text-[13px] font-medium text-[#475467bf]">Proceeding</th>
            <th className="px-8 py-4 text-center text-[13px] font-medium text-[#475467bf]">Orders</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {projects.map((project) => (
            <tr
              key={project.PROJECT}
              className="hover:bg-gray-50 cursor-pointer"
              onClick={() => router.push(`/projects/${project.PROJECT}`)}
            >
              <td className="px-8 py-4 flex items-center">
                {project.THUMBNAIL ? (
                  <div className="w-10 h-[30px] relative overflow-hidden">
                    <Image
                      src={project.THUMBNAIL}
                      alt={project.PROJECT}
                      width={40}
                      height={30}
                      className="object-cover rounded-sm"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-10 h-[30px] rounded-sm" />
                )}
              </td>
              <td className="px-8 py-4 font-medium">{project.PROJECT}</td>
              <td className="px-8 py-4 text-center">{project.FAVORITES_COUNT}</td>
              <td className="px-8 py-4 text-center">{project.PROCEEDING_COUNT}</td>
              <td className="px-8 py-4 text-center">{project.ORDERS_COUNT}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProjectsTable;
