import {
  HeartAddIcon,
  HeartCheckIcon,
  MinusSquareIcon,
  PlusSquareIcon,
} from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { ICustomerProject } from "@/types/project";
import Axios from "@/utils/axios";
import { HeartIcon as HeartIconFilled } from "@heroicons/react/20/solid";
import { HeartIcon } from "@heroicons/react/24/outline";
import { message, Popover, Spin } from "antd";
import clsx from "clsx";
import { LoadingOutlined } from "@ant-design/icons";
import { useTranslations, useLocale } from "next-intl";
import { useEffect, useState } from "react";
import styled from "styled-components";
import SearchInput from "../Customized/SearchInput";

const CustomPopover = styled(Popover)`
  & .ant-popover-inner {
    padding: 0px !important;
  }
`;

export default function FavoriteDropdown({
  product,
  buttonClassName,
  render,
}: {
  product: string;
  buttonClassName?: string;
  render?: (isFav: boolean) => any;
}) {
  const t = useTranslations("global");
  const { customer, setCustomer } = useShared();

  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newProjectInput, setNewProjectInput] = useState("");
  const [projects, setProjects] = useState([] as ICustomerProject[]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const [favLoading, setFavLoading] = useState(false);
  const [selectedProject, setSelectedProject] = useState("");

  const [overlallFavLoading, setOverlallFavLoading] = useState(false);

  const [searchVal, setSearchVal] = useState("");
  const [debouncedSearchVal, setDebouncedSearchVal] = useState(searchVal);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchVal(e.target.value);
  };

  const handleFavorite = async () => {
    let isFavorite = customer?.FAVORITES?.includes(product) ?? false;

    let res;

    if (isFavorite) {
      res = await Axios.post("/api/v2/backlinks/unfavorite", { product });
    } else {
      res = await Axios.post("/api/v2/backlinks/favorite", { product });
    }

    if (!!res?.data?.error) {
      return message.error(`${t(res?.data?.error.message)}`);
    }

    setOverlallFavLoading(false);
    if (Array.isArray(res.data?.data?.[0]?.FAVORITES)) {
      // @ts-ignore
      setCustomer({
        ...customer,
        FAVORITES: res.data?.data?.[0]?.FAVORITES,
      });
    }
  };

  const handleFavProject = async () => {
    let isFavorite =
      customer?.PROJECT_FAVORITES?.find(
        (i) => i.PROJECT === selectedProject
      )?.PRODUCTS?.includes(product) ?? false;

    let dataToSend = {
      project: selectedProject,
      product: product,
    };

    let res;

    if (isFavorite) {
      res = await Axios.post("/api/v2/projects/unfavorite", dataToSend);
    } else {
      res = await Axios.post("/api/v2/projects/favorite", dataToSend);
    }

    if (!!res?.data?.error) {
      return message.error(`${t(res?.data?.error.message)}`);
    }

    setFavLoading(false);
    setSelectedProject("");
    if (Array.isArray(res.data?.data?.[0]?.PROJECT_FAVORITES)) {
      // @ts-ignore
      setCustomer({
        ...customer,
        PROJECT_FAVORITES: res.data?.data?.[0]?.PROJECT_FAVORITES,
      });
    }
  };

  const handleCreateProject = async () => {
    if (newProjectInput?.length === 0) return setTyping(false);

    let regex = /^(?:\*\.)?[a-z0-9]+(?:[\-.][a-z0-9]+)*\.[a-z]{2,24}$/;

    if (regex.test(newProjectInput)) {
      let dataToSend = {
        DOMAIN: newProjectInput,
      };

      let { error } = await (
        await Axios.post("/api/projects/create", dataToSend)
      ).data;

      if (!!error) {
        console.log(error);
        return message.error(error.message);
      }

      fetchProjects();
      setNewProjectInput("");
      setTyping(false);
      setLoading(false);
    } else {
      message.error(`${t("INVALID_DOMAIN")}`);
    }
  };

  const fetchProjects = async () => {
    try {
      setProjectsLoading(true);
      const resp = await Axios.post("/api/v2/projects/get-projects", {
        archived: false,
        search: debouncedSearchVal,
      });
      if (resp?.data?.data.length) {
        setProjects(resp.data.data);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setProjectsLoading(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchVal(searchVal);
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [searchVal]);

  useEffect(() => {
    if (loading) {
      handleCreateProject();
    }
  }, [loading]);

  useEffect(() => {
    if (favLoading) {
      handleFavProject();
    }
  }, [favLoading]);

  useEffect(() => {
    if (overlallFavLoading) {
      handleFavorite();
    }
  }, [overlallFavLoading]);

  useEffect(() => {
    if (popoverOpen) {
      fetchProjects();
    }
  }, [popoverOpen, debouncedSearchVal]);

  return (
    <CustomPopover
      placement="left"
      trigger={["click"]}
      open={popoverOpen}
      onOpenChange={setPopoverOpen}
      styles={{ body: { padding: 0, boxShadow: "none" } }}
      overlayClassName="shadow-md rounded-[8px] bg-white border dark:border-0 dark:shadow-none border-gray-200 shadow whitespace-nowrap w-[250px] text-14 text-gray-700"
      rootClassName="dark:!border-0"
      content={
        <>
          <div className="py-[12px] px-[16px] font-medium">
            <SearchInput
              placeholder={t("Search Project")}
              value={searchVal}
              onChange={handleSearchChange}
            />
          </div>

          <hr className="dark:border-t-[0.5px] dark:opacity-20" />

          {!projectsLoading ? (
            projects?.length ? (
              projects?.slice(0, 5)?.map((p, i) => (
                <div key={i}>
                  <div
                    onClick={() => {
                      setSelectedProject(p?.PROJECT);
                      setFavLoading(true);
                    }}
                    className="!cursor-pointer py-[12px] px-[16px] font-normal hover:bg-secondary flex items-center justify-between"
                  >
                    <span>{p?.PROJECT}</span>

                    {favLoading && selectedProject === p?.PROJECT ? (
                      <Spin
                        indicator={
                          <LoadingOutlined style={{ fontSize: 15 }} spin />
                        }
                      />
                    ) : customer.PROJECT_FAVORITES?.find(
                        (i) => i.PROJECT === p?.PROJECT
                      )?.PRODUCTS?.includes(product) ? (
                      <HeartIconFilled className="!h-[15px] !w-[15px] !text-[#c21e56]" />
                    ) : (
                      <HeartIcon className="!h-[15px] !w-[15px]" />
                    )}
                  </div>
                  <hr className="dark:hidden" />
                </div>
              ))
            ) : (
              <div className="h-[100px] flex items-center justify-center">
                <span className="text-14">No Projects Found.</span>
              </div>
            )
          ) : (
            <div className="h-[100px] flex items-center justify-center">
              <Spin
                indicator={<LoadingOutlined style={{ fontSize: 15 }} spin />}
              />
            </div>
          )}

          <hr className="dark:border-t-[0.5px] dark:opacity-20" />

          {typing ? (
            <div className="py-[12px] px-[16px] font-medium flex gap-2 items-center hover:bg-secondary">
              <input
                onKeyUp={(e) => {
                  if (e.key === "Enter") {
                    setLoading(true);
                  }
                }}
                disabled={loading}
                placeholder="Start typing..."
                className="flex-1 w-full outline-none bg-[transparent]"
                value={newProjectInput}
                onChange={(e) => setNewProjectInput(e.target.value)}
              />
              {loading ? (
                <Spin
                  indicator={<LoadingOutlined style={{ fontSize: 15 }} spin />}
                />
              ) : (
                <button onClick={() => setLoading(true)}>
                  <PlusSquareIcon />
                </button>
              )}
            </div>
          ) : (
            <div
              onClick={() => setTyping(true)}
              className="py-[12px] px-[16px] font-medium flex gap-2 items-center hover:bg-secondary"
            >
              <PlusSquareIcon />
              <span>{t("Add project")}</span>
            </div>
          )}

          <hr className="dark:border-t-[0.5px] dark:opacity-20" />

          <button
            disabled={overlallFavLoading}
            onClick={() => setOverlallFavLoading(true)}
            className="w-full py-[12px] px-[16px] font-medium flex gap-2 items-center hover:bg-secondary"
          >
            {overlallFavLoading ? (
              <Spin
                indicator={<LoadingOutlined style={{ fontSize: 15 }} spin />}
              />
            ) : customer?.FAVORITES?.includes(product) ? (
              <MinusSquareIcon />
            ) : (
              <HeartCheckIcon stroke="#4BC34B" />
            )}

            {!customer?.FAVORITES?.includes(product) ? (
              <span>{t("Save without project")}</span>
            ) : (
              <span>{t("Remove favorites")}</span>
            )}
          </button>
        </>
      }
    >
      {render !== undefined ? (
        render(customer?.FAVORITES?.includes(product))
      ) : (
        <button
          className={clsx(
            "btn h-[38px] w-[38px] rounded-[8px] flex justify-center items-center text-content text-16 font-medium bg-secondary hover:bg-[#DDF]",
            buttonClassName
          )}
        >
          <HeartAddIcon
            stroke={
              customer?.FAVORITES?.includes(product) ? "#4BC34B" : "#475467"
            }
            className="h-[22px] w-[22px] text-content"
          />
        </button>
      )}
    </CustomPopover>
  );
}
