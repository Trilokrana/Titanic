import { ChevronRightIcon } from "@heroicons/react/20/solid";
import { HomeIcon } from "@heroicons/react/24/outline";

export default function Breadcrumb() {
  return (
    <nav className="w-full flex py-8" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-3">
        <li className="inline-flex items-center">
          <a
            href="#"
            className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600 dark:text-gray-400 dark:hover:text-white"
          >
            <HomeIcon className="w-[20px] h-[20px] text-gray-400" />
          </a>
        </li>
        <li>
          <div className="flex items-center">
            <ChevronRightIcon className="w-5 h-5 text-gray-400 mx-1" />
            <a
              href="#"
              style={{ fontSize: 14 }}
              className="text-sm font-medium text-[#98A2B3] hover:text-blue-600 md:ml-2 dark:text-gray-400 dark:hover:text-white"
            >
              Backlinks
            </a>
          </div>
        </li>
      </ol>
    </nav>
  );
}
