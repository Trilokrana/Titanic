"use client";
import Button from "@/components/Customized/Button";
import { EmptyIllustration } from "@/components/Customized/Illustrations";
import { AiBadgeIcon } from "@/components/Icons";
import AddLinkProfileModal from "@/components/Modals/Projects/AddLinkProfileModal";
import ArchiveProjectModal from "@/components/Modals/Projects/ArchiveProjectModal";
import ClearLinkProfileModal from "@/components/Modals/Projects/ClearLinkProfileModal";
import DeleteLinkProfileModal from "@/components/Modals/Projects/DeleteLinkProfileModal";
import UnarchiveProjectModal from "@/components/Modals/Projects/UnarchiveProjectModal";
import OrdersView from "@/components/Orders/OrdersView";
import BasicMeta from "@/components/Others/BasicMeta";
import LinkProfilesView from "@/components/Others/LinkProfilesView";
import ProductsView from "@/components/Others/ProductsView";
import { useShared } from "@/context/SharedContext";
import { ILinkProfile, ICustomerProject } from "@/types/project";
import Axios from "@/utils/axios";
import { Tabs, Spin } from "antd";
import { useTranslations } from "next-intl";
import { useParams, useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";

const CustomTabs = styled(Tabs)`
  width: 100%;

  & .ant-tabs-tab {
    font-size: 14px !important;
    font-weight: 500;
    color: #344054;
  }

  & .ant-tabs-ink-bar {
    background-color: #3466ca !important;
  }
`;

export default function Project() {
  const t = useTranslations("Projects");
  const { customer } = useShared();
<<<<<<< HEAD
  const params = useParams();
  const searchParams = useSearchParams();

  const projectName = params.project as string;

=======
  const searchParams = useSearchParams();
>>>>>>> origin/main
  const router = useRouter();
  const { project: projectId } = useParams();

  const [loading, setLoading] = useState(true);
  const [linkprofileLoading, setLinkprofileLoading] = useState(true);

  const tabParam = searchParams.get("tab");

  const [tab, setTab] = useState(
<<<<<<< HEAD
    searchParams.get("tab") === "linkprofile" ? "Linkprofile" : "Orders"
=======
    tabParam === "linkprofile" ? "Linkprofile" : "Orders"
>>>>>>> origin/main
  );
  const [archiveModalVisible, setArchiveModalVisible] = useState(false);
  const [unarchiveModalVisible, setUnarchiveModalVisible] = useState(false);
  const [addLinkprofilesModalVisible, setAddLinkprofilesModalVisible] =
    useState(false);
  const [clearLinkProfileModalVisible, setClearLinkProfileModalVisible] =
    useState(false);
  const [deleteLinkprofileModalVisible, setDeleteLinkprofileModalVisible] =
    useState(false);
  const [selectedLinkProfile, setSelectedLinkProfile] = useState(
    {} as ILinkProfile
  );

  const [project, setProject] = useState<ICustomerProject>(
    {} as ICustomerProject
  );
  const [linkProfiles, setLinkProfiles] = useState<ILinkProfile[]>(
    [] as ILinkProfile[]
  );

  const toggleAddLinkProfile = () => {
    setAddLinkprofilesModalVisible(!addLinkprofilesModalVisible);
  };
  const toggleClearLinkProfile = () => {
    setClearLinkProfileModalVisible(!clearLinkProfileModalVisible);
  };
  const toggleDeleteLinkProfile = () => {
    setDeleteLinkprofileModalVisible(!deleteLinkprofileModalVisible);
  };

  const handleArchive = () => setArchiveModalVisible(!archiveModalVisible);
  const handleUnarchive = () =>
    setUnarchiveModalVisible(!unarchiveModalVisible);

  const handleDeleteClick = (profile: ILinkProfile) => {
    setSelectedLinkProfile(profile);
    toggleDeleteLinkProfile();
  };

  const fetchInitialData = async () => {
    let response = await Axios.post("/api/v2/projects/get-project-details", {
<<<<<<< HEAD
      project: projectName,
=======
      project: projectId,
>>>>>>> origin/main
    });

    if (response.data?.data?.length) {
      setProject(response.data?.data[0]);
    }
    setLoading(false);
  };

  const fetchLinkProfiles = async () => {
    let response = await Axios.post("/api/projects/get-linkprofiles", {
<<<<<<< HEAD
      PROJECT: projectName,
=======
      PROJECT: projectId,
>>>>>>> origin/main
    });

    console.log(response);

    if (!!response.data?.data) {
      setLinkProfiles(response.data.data);
    }
    setLinkprofileLoading(false);
  };

  useEffect(() => {
<<<<<<< HEAD
    if (loading && !!projectName) {
=======
    if (loading && !!projectId) {
>>>>>>> origin/main
      fetchInitialData();
    }
  }, [loading]);

  useEffect(() => {
<<<<<<< HEAD
    if (linkprofileLoading && !!projectName) {
=======
    if (linkprofileLoading && !!projectId) {
>>>>>>> origin/main
      fetchLinkProfiles();
    }
  }, [linkprofileLoading]);

  const extraTabContent = !loading && (
    <>
      {linkProfiles.length && tab === "Linkprofile" ? (
        <div className="flex-1 flex justify-end gap-3">
          <Button
            type="text"
            $color="#FFFAEB"
            className="h-[36px] px-5 text-[#B54708] text-14 font-medium border-[#FEDF89] hover:opacity-[0.5!important]"
            onClick={toggleAddLinkProfile}
          >
            {t("Add new domains")}
          </Button>
          <Button
            type="text"
            $color="#FFFAEB"
            className="h-[36px] px-5 text-[#B54708] text-14 font-medium border-[#FEDF89] hover:opacity-[0.5!important]"
            onClick={toggleClearLinkProfile}
          >
            {t("Delete link profile")}
          </Button>
        </div>
      ) : (
        <div className="flex-1 flex justify-end gap-5 ">
          {!project.ARCHIVED ? (
            <Button
              type="text"
              $color="#FFFAEB"
              className="h-[36px] px-5 text-[#B54708] text-14 font-medium border-[#FEDF89] hover:opacity-[0.5!important]"
              onClick={handleArchive}
            >
              {t("Archive project")}
            </Button>
          ) : (
            <Button
              type="text"
              $color="#FFFAEB"
              className="h-[36px] px-5 text-[#B54708] text-14 font-medium border-[#FEDF89] hover:opacity-[0.5!important]"
              onClick={handleUnarchive}
            >
              {t("Unarchive project")}
            </Button>
          )}
        </div>
      )}
    </>
  );

  const items = [
    {
      key: "Orders",
      label: t("Orders"),
      children: (
        <div className="min-h-[calc(100vh-280px)]">
          {loading ? (
            <div className="h-[calc(100vh-280px)] flex justify-center items-center">
              <Spin />
            </div>
          ) : project.ORDERS_COUNT > 0 ? (
            <OrdersView project={project.PROJECT} />
          ) : (
            <div className="h-[calc(100vh-250px)] flex flex-col items-center justify-center">
              <EmptyIllustration />
              <div className="text-primary text-20 font-semibold mt-5">
                {t("No orders available")}
              </div>
              <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
                {t("There are no orders for this project yet")}
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      key: "Favorites",
      label: t("Favorites"),
      children: (
        <div className="min-h-[calc(100vh-280px)]">
          {loading ? (
            <div className="h-[calc(100vh-280px)] flex justify-center items-center">
              <Spin />
            </div>
          ) : project.FAVORITES_COUNT > 0 ? (
            <div className="">
              <ProductsView
                noPagination
                previewMode
                apiUrl="/api/v2/projects/get-favorites"
                apiParams={{
                  project: searchParams.get("project"),
                }}
                showFavoriteRemove={true}
              />
            </div>
          ) : (
            <div className="h-[calc(100vh-250px)] flex flex-col items-center justify-center">
              <EmptyIllustration />
              <div className="text-primary text-20 font-semibold mt-5">
                {t("No favorites available")}
              </div>
              <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
                {t("There are no favorites available for this project yet")}
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      key: "Linkprofile",
      label: t("Link profile"),
      children: (
        <div className="min-h-[calc(100vh-280px)]">
          {linkprofileLoading ? (
            <div className="h-[calc(100vh-280px)] flex justify-center items-center">
              <Spin />
            </div>
          ) : linkProfiles.length > 0 ? (
            <LinkProfilesView
              profiles={linkProfiles}
              onDelete={handleDeleteClick}
            />
          ) : (
            <div className="h-[calc(100vh-250px)] flex flex-col items-center justify-center">
              <EmptyIllustration />
              <div className="text-primary text-20 font-semibold mt-5">
                {t("No link profile available")}
              </div>
              <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
                {t("Here you upload your link profile")}
              </div>
              <button
                onClick={toggleAddLinkProfile}
                className="mt-[20px] h-[40px] w-[280px] text-[15px] bg-[#4BC34B] text-white font-semibold rounded-lg"
              >
                {t("Upload link profile!")}
              </button>
              <Button
                onClick={() => router.push("/linkfinder-ai")}
                className="mt-[20px] h-[40px] w-[280px] text-[15px] text-primary rounded-lg border-primary"
              >
                <span className="relative font-medium">
                  {t("Sync from Linkfinder")}
                  <AiBadgeIcon className="absolute -right-[22px] top-[4px]" />
                </span>
              </Button>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
<<<<<<< HEAD
      <BasicMeta title={searchParams.get("project") ?? ""} />
=======
      <BasicMeta title={projectId as string} />
>>>>>>> origin/main

      <ArchiveProjectModal show={archiveModalVisible} onClose={handleArchive} />
      <UnarchiveProjectModal
        show={unarchiveModalVisible}
        onClose={handleUnarchive}
      />
      <AddLinkProfileModal
        show={addLinkprofilesModalVisible}
        onClose={toggleAddLinkProfile}
        onSuccess={() => setLinkprofileLoading(true)}
      />
      <ClearLinkProfileModal
        show={clearLinkProfileModalVisible}
        onClose={toggleClearLinkProfile}
        onSuccess={() => setLinkprofileLoading(true)}
      />
      <DeleteLinkProfileModal
        show={deleteLinkprofileModalVisible}
        onClose={toggleDeleteLinkProfile}
        linkProfile={selectedLinkProfile}
        onSuccess={() => {
          setLinkprofileLoading(true);
          setSelectedLinkProfile({} as ILinkProfile);
        }}
      />

      <div className="text-content text-22 xl:text-24 font-medium leading-[38px] flex justify-between items-center">
        <div className="flex-1 ml-[28px] text-22 text-content font-medium">
<<<<<<< HEAD
          {searchParams.get("project")}
=======
          {projectId}
>>>>>>> origin/main
        </div>
      </div>

      <div className="mt-5 pb-422 bg-white rounded-[8px]">
        {/* <CustomTabs
          activeKey={tab}
          onChange={setTab}
          tabBarStyle={{ padding: "0 32px", height: 70 }}
          tabBarExtraContent={extraTabContent}
        >
          <Tabs.TabPane key="Orders" tab={t("Orders")}>
            <div className="min-h-[calc(100vh-280px)]">
              {loading ? (
                <div className="h-[calc(100vh-280px)] flex justify-center items-center">
                  <Spin />
                </div>
              ) : project.ORDERS_COUNT > 0 ? (
                <OrdersView project={project.PROJECT} />
              ) : (
                <div className="h-[calc(100vh-250px)] flex flex-col items-center justify-center">
                  <EmptyIllustration />

                  <div className="text-primary text-20 font-semibold mt-5">
                    {t("No orders available")}
                  </div>
                  <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
                    {t("There are no orders for this project yet")}
                  </div>
                </div>
              )}
            </div>
          </Tabs.TabPane>
          <Tabs.TabPane key="Favorites" tab={t("Favorites")}>
            <Tabs.TabPane key="Favorites" tab={t("Favorites")}>
              <div className="min-h-[calc(100vh-280px)]">
                {loading ? (
                  <div className="h-[calc(100vh-280px)] flex justify-center items-center">
                    <Spin />
                  </div>
                ) : project.FAVORITES_COUNT > 0 ? (
                  // @ts-ignore
                  <div className="">
                    <ProductsView
                      noPagination
                      previewMode
                      apiUrl="/api/v2/projects/get-favorites"
                      apiParams={{
<<<<<<< HEAD
                        project: searchParams.get("project"),
=======
                        project: projectId,
>>>>>>> origin/main
                      }}
                      showFavoriteRemove={true}
                    />
                  </div>
                ) : (
                  <div className="h-[calc(100vh-250px)] flex flex-col items-center justify-center">
                    <EmptyIllustration />

                    <div className="text-primary text-20 font-semibold mt-5">
                      {t("No favorites available")}
                    </div>
                    <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
                      {t(
                        "There are no favorites available for this project yet"
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Tabs.TabPane>
            <Tabs.TabPane key="Linkprofile" tab={t("Link profile")}>
              <div className="min-h-[calc(100vh-280px)]">
                {linkprofileLoading ? (
                  <div className="h-[calc(100vh-280px)] flex justify-center items-center">
                    <Spin />
                  </div>
                ) : linkProfiles.length > 0 ? (
                  <LinkProfilesView
                    profiles={linkProfiles}
                    onDelete={handleDeleteClick}
                  />
                ) : (
                  <div className="h-[calc(100vh-250px)] flex flex-col items-center justify-center">
                    <EmptyIllustration />

                    <div className="text-primary text-20 font-semibold mt-5">
                      {t("No link profile available")}
                    </div>
                    <div className="mt-3 text-gray-600 text-14 font-normal max-w-[480px] text-center">
                      {t("Here you upload your link profile")}
                    </div>

                    <button
                      onClick={toggleAddLinkProfile}
                      className="mt-[20px] h-[40px] w-[280px] text-[15px] bg-[#4BC34B] text-white font-semibold rounded-lg"
                    >
                      {t("Upload link profile!")}
                    </button>
                    <Button
                      onClick={() => router.push("/linkfinder-ai")}
                      className="mt-[20px] h-[40px] w-[280px] text-[15px] text-primary rounded-lg border-primary"
                    >
                      <span className="relative font-medium">
                        {t("Sync from Linkfinder")}
                        <AiBadgeIcon className="absolute -right-[22px] top-[4px]" />
                      </span>
                    </Button>
                  </div>
                )}
              </div>
            </Tabs.TabPane>
          </Tabs.TabPane>
        </CustomTabs> */}
        <CustomTabs
          activeKey={tab}
          onChange={setTab}
          tabBarStyle={{ padding: "0 32px", height: 70 }}
          tabBarExtraContent={extraTabContent}
          items={items}
        />
      </div>
    </div>
  );
}
