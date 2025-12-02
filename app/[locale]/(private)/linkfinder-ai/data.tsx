"use client";
import Button from "@/components/Customized/Button";
import Favicon from "@/components/Customized/Favicon";
import AiSearchHistory from "@/components/Linkfinder/AiSearchHistory";
import AiSearchInput from "@/components/Linkfinder/AiSearchInput";
import LottieLoader from "@/components/Loader/LottieLoader";
import { useShared } from "@/context/SharedContext";
import { TSearchAiQuery } from "@/types/search";
import Axios from "@/utils/axios";
import {
  extractDomain,
  removeDomainProtocol,
  truncate,
} from "@/utils/functions";
import {
  ArrowLeftIcon,
  GlobeAltIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { ExclamationIcon, XIcon as XMarkIcon2 } from "@/components/Icons";
import { Alert, Checkbox, message } from "antd";
import clsx from "clsx";
import { useRouter } from "@/i18n/routing";
import { useEffect, useState } from "react";
import styled from "styled-components";
import { useTranslations } from "next-intl";
import BasicMeta from "@/components/Others/BasicMeta";
import Show from "@/components/Others/Show";
import AiDomainInput from "@/components/Linkfinder/AiDomainInput";
import AiKeywordInput from "@/components/Linkfinder/AiKeywordInput";
import AiCompetitorInput from "@/components/Linkfinder/AiCompetitorInput";
import Image from "next/image";
import { DOMAIN_REGEX } from "@/utils/regex";
import CustomTooltip from "@/components/Customized/Tooltip";

const StyledDiv = styled.div<{ darkMode: boolean }>`
  .bg-hover {
    background: ${({ darkMode }) => (darkMode ? "#FFFFFF0D" : "#e5e7eb")};
    border: 1px solid transparent;
    transition: all 0.5s;
    opacity: 0;
  }
  &:hover .bg-hover {
    opacity: 1;
  }
`;

const StyledCheckbox = styled(Checkbox)<{ darkMode: boolean }>`
  .ant-checkbox-inner {
    border-color: ${({ darkMode }) =>
      darkMode ? "#383c46" : "#E5E7EB"} !important;
  }
  .ant-checkbox-inner {
    background-color: ${({ darkMode }) =>
      darkMode ? "#1f2937" : "#F0F4F7"} !important;
  }
  .ant-checkbox-inner:after {
    border-color: ${({ darkMode }) =>
      darkMode ? "#222222" : "#F0F4F7"} !important;
  }
  .ant-checkbox-checked .ant-checkbox-inner {
    border-color: ${({ darkMode }) =>
      darkMode ? "#E1FF01" : "#3D50EA"} !important;
    background-color: ${({ darkMode }) =>
      darkMode ? "#E1FF01" : "#3D50EA"} !important;
  }
`;

interface IKeyword {
  keyword: string;
  keyword_difficulty: number;
  volume: number;
  is_commercial: boolean;
  is_informational: boolean;
  is_transactional: boolean;
}

// interface ICompetitor {
//   competitor_domain: string;
// }

export default function LinkfinderAi() {
  const t = useTranslations("LinkFinderAI");
  const { customer, setCustomer, darkMode, setDarkMode } = useShared();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [isLoadingKeywords, setIsLoadingKeywords] = useState(false);
  const [isLoadingAddKeyword, setIsLoadingAddKeyword] = useState(false);
  const [isLoadingAddCompetitor, setIsLoadingAddCompetitor] = useState(false);
  const [isLoadingCompetitors, setIsLoadingCompetitors] = useState(false);
  const [isLoadingBacklinks, setIsLoadingBacklinks] = useState(false);
  const [showSearchCompetitorsBtn, setShowSearchCompetitorsBtn] =
    useState(false);
  const [showSearchBacklinksBtn, setShowSearchBacklinksBtn] = useState(false);
  const [keywords, setKeywords] = useState<IKeyword[]>([]);
  const [competitors, setCompetitors] = useState<string[]>([]);
  const [hoveredProjectIndex, setHoveredProjectIndex] = useState<number | null>(
    null,
  );
  const [showFreeLimit, setShowFreeLimit] = useState<boolean>(false);
  const [showFreeLimitExceeded, setShowFreeLimitExceeded] =
    useState<boolean>(false);
  const [showDeleteIcon, setShowDeleteIcon] = useState<boolean>(false);
  const [data, setData] = useState({} as TSearchAiQuery);
  const [isSearchCompleted, setIsSearchCompleted] = useState(false);
  let timeoutId: ReturnType<typeof setTimeout>;

  console.log("data", data.keywords);

  const handleHideFreeLimit = () => {
    sessionStorage.setItem("HideFreeLimit", "true");
    setShowFreeLimit(false);
  };

  const handleRecentProjectRemove = (project: string) => async (e: any) => {
    e.preventDefault();
    e.stopPropagation();

    Axios.post("/api/v2/projects/linkfinder-hide", {
      PROJECT: project,
    });

    setCustomer({
      ...customer,
      LINKFINDER_SUGGESTION: customer.LINKFINDER_SUGGESTION?.filter(
        (i) => i !== project,
      ),
    });
  };

  const handleAddKeyword = async (keyword: string, clearInput: () => void) => {
    try {
      setIsLoadingAddKeyword(true);
      const iskeywordExists = keywords.some(
        (item) => item.keyword.toLowerCase() === keyword.toLowerCase(),
      );

      if (iskeywordExists) {
        handleKeywordCheckboxChange(keyword.toLowerCase(), true);
        return;
      }

      const res = await Axios.post("/api/ai/get-keyword-metrics", {
        keyword,
        country: data.region,
      });

      if (res.data.data.length) {
        const data = res.data.data?.[0];
        const keywordData = {
          keyword: data.keyword,
          keyword_difficulty: data.difficulty,
          volume: data.volume,
          is_commercial: data.intents?.commercial || false,
          is_informational: data.intents?.informational || false,
          is_transactional: data.intents?.transactional || false,
        };

        setKeywords((prevData) => [...prevData, keywordData]);
        handleKeywordCheckboxChange(keyword, true);
        message.info("Keyword added successfully!");
      } else {
        message.error("No such keyword found!");
      }
    } catch (error) {
      console.log(error);
      message.error("Something went wrong! Try another keyword");
    } finally {
      clearInput();
      setIsLoadingAddKeyword(false);
    }
  };

  const handleAddCompetitor = async (
    domain: string,
    clearInput: () => void,
  ) => {
    try {
      setIsLoadingAddCompetitor(true);

      if (!DOMAIN_REGEX.test(domain))
        return message.error("Please enter a valid domain!");

      const extractedDomain = extractDomain(domain);

      const isCompetitorExists = competitors.includes(extractedDomain);

      if (isCompetitorExists)
        return message.info("Competitor already added in the list!");

      setCompetitors((prevData) => [...prevData, extractedDomain]);
      handleCompetitorCheckboxChange(domain, true);
      message.info("Competitor added successfully!");
    } catch (error) {
      console.log(error);
    } finally {
      clearInput();
      setIsLoadingAddCompetitor(false);
    }
  };

  const handleFindKeywords = async (target: string, region: string) => {
    setIsLoadingKeywords(true);

    try {
      const [keywordRes] = await Promise.all([
        Axios.post("/api/ai/get-keyword-suggestions", {
          domain: target,
          country: region,
        }),
        Axios.post("/api/ai/fetch-project-metrics", {
          target,
          region,
        }),
      ]);

      setData({ ...data, target, region });
      setKeywords(keywordRes.data.data);
      setCurrentStep(2);
    } catch (error) {
      console.log(error);
      message.error("Something went wrong! Please try again.");
    } finally {
      setIsLoadingKeywords(false);
    }
  };

  const handleCancel = () => {
    setCurrentStep(1);
    setData({ target: "", region: "", keywords: [], competitors: [] });
  };

  const handleMouseEnter = (index: number) => {
    setHoveredProjectIndex(index);
    timeoutId = setTimeout(() => {
      setShowDeleteIcon(true);
    }, 1000); // 1 sec delay
  };

  const handleMouseLeave = () => {
    setHoveredProjectIndex(null);
    setShowDeleteIcon(false);
    clearTimeout(timeoutId);
  };

  const handleKeywordCheckboxChange = (keyword: string, addOnly = false) => {
    setData((prevData) => {
      const keywords = prevData.keywords || [];
      if (keywords.includes(keyword)) {
        if (addOnly) return prevData;
        return {
          ...prevData,
          keywords: keywords.filter((item) => item !== keyword),
        };
      } else {
        if (keywords.length >= 5) {
          message.warning("You can select a maximum of 5 keywords!");
          return prevData;
        }
        return { ...prevData, keywords: [...keywords, keyword] };
      }
    });
  };

  const handleCompetitorCheckboxChange = (
    competitor: string,
    addOnly = false,
  ) => {
    setData((prevData) => {
      const competitors = prevData.competitors || [];
      if (competitors.includes(competitor)) {
        if (addOnly) return prevData;
        return {
          ...prevData,
          competitors: competitors.filter((item) => item !== competitor),
        };
      } else {
        if (competitors.length >= 5) {
          message.warning("You can select a maximum of 5 competitors!");
          return prevData;
        }
        return { ...prevData, competitors: [...competitors, competitor] };
      }
    });
  };

  const handleFindCompetitors = async () => {
    try {
      if (data?.keywords?.length > 5)
        return message.warning("You can select a maximum of 5 keywords!");
      setIsLoadingCompetitors(true);
      setCurrentStep(3);
      const res = await Axios.post("/api/ai/get-competitors", {
        keywords: data?.keywords,
        country: data.region,
        target: data.target,
      });
      setCompetitors(res.data.data);
    } catch (error) {
      message.error("Something went wrong!");
    } finally {
      setIsLoadingCompetitors(false);
    }
  };

  const handleFindBacklinks = async () => {
    try {
      if (data?.competitors?.length > 5)
        return message.warning("You can select a maximum of 5 competitors!");

      setIsLoadingBacklinks(true);

      const res = await Axios.post("/api/ai/search", data);
      if (!!res.data?.ID) {
        router.push("/linkfinder-ai/" + res.data?.ID);
        setIsSearchCompleted(true);
      } else {
        return message.error("Something went wrong!");
      }
    } catch (error) {
      message.error("Something went wrong!");
    } finally {
      setIsLoadingBacklinks(false);
    }
  };

  useEffect(() => {
    if (data.keywords?.length > 0) {
      setShowSearchCompetitorsBtn(true);
    } else {
      setShowSearchCompetitorsBtn(false);
    }

    if (data.competitors?.length > 0) {
      setShowSearchBacklinksBtn(true);
    } else {
      setShowSearchBacklinksBtn(false);
    }
  }, [data.keywords, data.competitors]);

  // Handle Dark Mode
  useEffect(() => {
    if (localStorage.getItem("darkMode") === null) {
      localStorage.setItem("darkMode", true + "");
      setDarkMode(true);
    }
  }, []);

  useEffect(() => {
    if (customer?.STATUS === "REGISTERED") {
      let difference =
        customer.MONTHLY_AI_CREDITS - customer.MONTHLY_AI_CREDITS_USED;

      if (difference == 0) {
        setShowFreeLimitExceeded(true);
      } else if (difference <= 5) {
        let HideFreeLimit = sessionStorage.getItem("HideFreeLimit");
        setShowFreeLimit(HideFreeLimit !== "true");
      }
    }
  }, [customer]);

  return (
    <>
      <BasicMeta title="Linkfinder" />

      <div
        className={clsx(
          "min-h-[calc(100vh-165px)] flex flex-col items-center pb-[32px]",
          {
            "justify-center":
              isLoadingKeywords ||
              isLoadingCompetitors ||
              isLoadingBacklinks ||
              isSearchCompleted,
          },
        )}
      >
        <Show
          IF={
            isLoadingKeywords ||
            isLoadingCompetitors ||
            isLoadingBacklinks ||
            isSearchCompleted
          }
        >
          <div className="fade-in w-full h-[10vh] flex flex-col justify-center items-center gap-[16px]">
            <LottieLoader />
            <div className="animate-pulse text-content text-20 font-semibold">
              <Show IF={isLoadingKeywords}>
                <>{t("Linkfinder AI is finding relevant keywords")}</>
              </Show>
              <Show IF={isLoadingCompetitors}>
                <>{t("Linkfinder AI is finding your competitors")}</>
              </Show>
              <Show IF={isLoadingBacklinks || isSearchCompleted}>
                <>
                  {t(
                    "Linkfinder AI is finding most relevant backlinks you should buy",
                  )}
                </>
              </Show>
            </div>
          </div>
        </Show>

        <Show
          IF={
            !isLoadingKeywords &&
            !isLoadingCompetitors &&
            !isLoadingBacklinks &&
            !isSearchCompleted
          }
        >
          <>
            <div className="transition-all py-[36px] gap-[24px] flex flex-col items-center w-full rounded-lg bg-white  dark:bg-[#FFFFFF0D] border border-[#E5E7EB] dark:border-[#FFFFFF1A]">
              <div className="text-[#3D50EA] dark:text-[#E1FF00] text-12 font-semibold">
                {t("Step")} {currentStep} {t("of")} 3
              </div>

              <Show IF={currentStep === 1}>
                <>
                  <div className="text-content text-center text-[36px] leading-[46px] font-bold">
                    {t("Which website would you like us to optimize?")}
                  </div>
                  <div className="text-center text-16 text-content w-[780px]">
                    {t(
                      "We'll find keywords, competitors, and backlink suggestions tailored to you",
                    )}
                  </div>
                </>
              </Show>

              <Show IF={currentStep === 2}>
                <>
                  <h1 className="text-content text-center text-[36px] leading-[46px] font-bold">
                    {t("Which keyword would you like to optimize?")}
                  </h1>
                  <div className="text-center text-16 text-content w-[780px]">
                    {t(
                      "Linkfinder AI has found keywords that match your website, Pick up to 5 keywords that are most relevant for your audience, You can also add your own keywords if something is missing",
                    )}
                  </div>
                </>
              </Show>

              <Show IF={currentStep === 3}>
                <>
                  <h1 className="text-content text-center text-[36px] leading-[46px] font-bold">
                    {t("Choose your top competitors")}
                  </h1>
                  <div className="text-center text-16 text-content w-[670px]">
                    {t(
                      "LinkFinder AI has found websites that compete with yours in organic search, Select up to 5 that matter most or add any others you know we missed",
                    )}
                  </div>
                </>
              </Show>

              <Show IF={currentStep === 2 || currentStep === 3}>
                <div className="mt-2 mb-8 py-2 px-4 rounded-lg bg-[#F0F4F7] dark:bg-gray-800 flex items-center justify-between gap-6 shadow-md">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center">
                      <GlobeAltIcon className="mr-1.5 h-5 w-5 dark:text-white" />
                      <div className="text-sm font-medium text-content dark:text-white truncate max-w-xs">
                        {removeDomainProtocol(data?.target)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Image
                        width={20}
                        height={20}
                        alt={data?.region}
                        className="h-5 w-5 rounded-full object-cover border-2 border-gray-600"
                        src={`/assets/svg/flags-icons/${data?.region?.toLowerCase()}.svg`}
                      />
                      <span className="text-sm dark:text-white font-medium">
                        {data?.region}
                      </span>
                    </div>
                  </div>

                  <XMarkIcon
                    onClick={() => handleCancel()}
                    className="cursor-pointer h-4 w-4 hover:text-gray-500 dark:text-gray-400 dark:hover:text-gray-200"
                  />
                </div>
              </Show>

              {/* Step-1 Domain Input */}
              <Show IF={currentStep === 1}>
                <AiDomainInput
                  data={data}
                  onTarget={(target: string, region: string) => {
                    handleFindKeywords(target, region);
                  }}
                  freeLimitExceeded={showFreeLimitExceeded}
                />
              </Show>

              {/* Step-2 Keyword Input */}
              <Show IF={currentStep === 2}>
                <>
                  <div className="text-content text-sm -mb-2">
                    {data?.keywords?.length ?? 0} out of 5 keyword selected
                  </div>
                  <AiKeywordInput
                    onAddKeyword={handleAddKeyword}
                    isLoadingAddKeyword={isLoadingAddKeyword}
                    isLoadingCompetitors={isLoadingCompetitors}
                    showSubmitBtn={showSearchCompetitorsBtn}
                    onFindCompetitors={handleFindCompetitors}
                  />
                </>
              </Show>

              {/* Step-3 Competitor Input */}
              <Show IF={currentStep === 3}>
                <>
                  <div className="text-content text-sm -mb-2">
                    {data?.competitors?.length ?? 0} out of 5 competitors
                    selected
                  </div>
                  <AiCompetitorInput
                    onAddCompetitor={handleAddCompetitor}
                    isLoadingAddCompetitor={isLoadingAddCompetitor}
                    isLoadingBacklinks={isLoadingBacklinks}
                    showSubmitBtn={showSearchBacklinksBtn}
                    onFindBacklinks={handleFindBacklinks}
                  />
                </>
              </Show>

              <Show IF={showFreeLimit}>
                <div className="h-[40px] px-[16px] border-[1.5px] border-[#94969C] text-[#94969C] rounded-[8px] flex items-center gap-[8px]">
                  <span className="text-14 font-bold">
                    {customer.MONTHLY_AI_CREDITS_USED}/
                    {customer.MONTHLY_AI_CREDITS} {t("free searches")}
                  </span>
                  <XMarkIcon2
                    className="stroke-[#94969C] stroke-[1.5px] h-[10px] w-[10px] cursor-pointer"
                    onClick={handleHideFreeLimit}
                  />
                </div>
              </Show>

              {/* Back button */}

              <Show IF={currentStep > 1}>
                <Button
                  className="group hover:!border-[#3D50EA] hover:!text-[#3D50EA] dark:hover:!border-[#E1FF00] dark:hover:!text-[#E1FF00]"
                  variant="outlined"
                  onClick={() => {
                    setCurrentStep(currentStep - 1);
                    setData({ ...data, keywords: [], competitors: [] });
                  }}
                  icon={
                    <ArrowLeftIcon className="h-[14px] w-[14px] stroke-content group-hover:!stroke-[#3D50EA] dark:group-hover:!stroke-[#E1FF00]" />
                  }
                >
                  {t("Back")}
                </Button>
              </Show>

              <Show IF={showFreeLimitExceeded}>
                <div className="w-[370px] py-[8px] px-[16px] border-[1.5px] border-[#FEC84B] text-[#94969C] rounded-[8px] flex items-center gap-[8px]">
                  <ExclamationIcon
                    className="h-[14px] w-[14px] min-w-[14px] stroke-[#FEC84B]"
                    strokeOpacity="1"
                  />
                  <span className="text-14 leading-24 font-bold">
                    {t("You have used up your free search queries")}{" "}
                    <span
                      id="launch-chat"
                      className="underline underline-offset-4 cursor-pointer"
                    >
                      {t("live chat")}
                    </span>
                    .
                  </span>
                </div>
              </Show>

              <Show IF={customer.PROJECTS?.length > 0 && currentStep === 1}>
                <div className="flex items-center gap-8 justify-center">
                  {customer?.LINKFINDER_SUGGESTION?.slice(0, 5).map(
                    (project, i) => (
                      <StyledDiv
                        darkMode={darkMode}
                        key={i}
                        className={clsx(
                          "relative py-[24px] w-[100px] rounded-[8px] flex flex-col items-center gap-[8px] cursor-pointer",
                        )}
                        onMouseEnter={() => handleMouseEnter(i)}
                        onMouseLeave={handleMouseLeave}
                        onClick={() => {
                          setData({
                            ...data,
                            target: extractDomain(project),
                          });
                        }}
                      >
                        <div className="bg-hover absolute top-0 left-0 w-full h-full rounded-[8px] z-0"></div>
                        <Favicon
                          target={project}
                          className="bg-gray-100 dark:bg-[#FFFFFF1A] h-[48px] w-[48px] p-[12px] rounded-full z-10 text-content"
                        />
                        <div className="text-[#8A8D95] text-[11px] text-center whitespace-nowrap font-medium z-10">
                          {truncate(extractDomain(project), 14)}
                        </div>
                        <Button
                          shape="circle"
                          onClick={handleRecentProjectRemove(project)}
                          icon={
                            <XMarkIcon className="h-[14px] w-[14px] stroke-content " />
                          }
                          className={clsx(
                            "h-[20px] !w-[20px] !min-w-[20px] border-0 absolute top-[6px] right-[6px] bg-none rounded-full p-1 opacity-0 transition-all",
                            {
                              "!opacity-80 hover:!opacity-100":
                                hoveredProjectIndex === i && showDeleteIcon,
                            },
                          )}
                        />
                      </StyledDiv>
                    ),
                  )}
                </div>
              </Show>

              {/* Keywords Table*/}
              <Show IF={currentStep === 2 && !isLoadingKeywords}>
                <>
                  <div className="text-content text-center text-[16px] font-bold mt-8">
                    💡 {t("LinkFinder AI Keyword Suggestions")}
                  </div>

                  <div className="overflow-x-auto w-[840px] mt-2 rounded-lg border border-[#E5E7EB] dark:border-[#FFFFFF1A]">
                    <table className="min-w-full">
                      <thead>
                        <tr className="text-gray-500 dark:text-gray-400 border-b border-[#E5E7EB] dark:border-[#FFFFFF1A]">
                          <th className="px-4 py-4 text-left w-[30px]"></th>
                          <th className="px-4 py-4 text-left">Keyword</th>
                          <th className="px-4 py-4 text-right">
                            <CustomTooltip
                              title={t("Keyword Difficulty (KD)")}
                              content={
                                <>
                                  <div>
                                    {t(
                                      "Shows how hard it is to rank for this keyword in Google's top results, on a scale of 0 to 100",
                                    )}
                                  </div>
                                  <div className="-ml-1">
                                    {t(
                                      "💡 A lower KD means it's easier to rank, while a higher KD indicates more competition",
                                    )}
                                  </div>
                                </>
                              }
                              placement="top"
                            >
                              KD
                            </CustomTooltip>
                          </th>
                          <th className="px-4 py-4 text-right">
                            <CustomTooltip
                              title={t("Search Volume")}
                              content={
                                <>
                                  <div>
                                    {t(
                                      "Average monthly search volume for this keyword in your selected country (eg, Germany)",
                                    )}
                                  </div>
                                  <div className="-ml-1">
                                    {t(
                                      "💡 A higher volume means more people are searching for this keyword",
                                    )}
                                  </div>
                                </>
                              }
                              placement="top"
                            >
                              Volume
                            </CustomTooltip>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {keywords?.map((item: any, i) => (
                          <tr
                            key={i}
                            className="text-content dark:text-gray-400"
                          >
                            <td className="px-4 py-4 text-left align-top">
                              <StyledCheckbox
                                darkMode={darkMode}
                                checked={data?.keywords?.includes(item.keyword)}
                                onChange={() =>
                                  handleKeywordCheckboxChange(item.keyword)
                                }
                                onClick={(e) => e.stopPropagation()}
                              />
                            </td>
                            <td className="px-4 py-4 text-left flex flex-col gap-1 font-medium max-w-[600px] text-ellipsis overflow-hidden">
                              <div className="truncate">{item.keyword}</div>
                              <div className="flex gap-1">
                                <Show IF={item.is_commercial}>
                                  <div className="text-[#3D50EA] dark:text-[#E1FF01] px-2 h-[20px] rounded-md text-[12px]  bg-[#F0F4F7] dark:bg-gray-800 max-w-min flex items-center">
                                    Commercial
                                  </div>
                                </Show>
                                <Show IF={item.is_informational}>
                                  <div className="text-[#3D50EA] dark:text-[#E1FF01] px-2 h-[20px] rounded-md text-[12px]  bg-[#F0F4F7] dark:bg-gray-800 max-w-min flex items-center">
                                    Informational
                                  </div>
                                </Show>
                                <Show IF={item.is_transactional}>
                                  <div className="text-[#3D50EA] dark:text-[#E1FF01] px-2 h-[20px] rounded-md text-[12px]  bg-[#F0F4F7] dark:bg-gray-800 max-w-min flex items-center">
                                    Transactional
                                  </div>
                                </Show>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-right align-top font-medium">
                              {item.keyword_difficulty}
                            </td>
                            <td className="px-4 py-4 text-right align-top font-medium">
                              {item.volume}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              </Show>

              {/* Competitors List*/}
              <Show IF={currentStep === 3 && !isLoadingCompetitors}>
                <>
                  <div className="mt-4 rounded-lg p-4 w-[700px]">
                    <div className="text-content text-center text-[16px] font-bold">
                      💡 {t("LinkFinder AI Competitor Suggestions")}
                    </div>
                    <div className="mt-8 flex flex-wrap justify-center gap-2">
                      {competitors?.map((item: any, i) => (
                        <button
                          key={i}
                          onClick={() => handleCompetitorCheckboxChange(item)}
                          className={`px-4 py-2 rounded-3xl text-sm font-semibold cursor-pointer border ${
                            data?.competitors?.includes(item)
                              ? "text-[#3D50EA] border-[#3D50EA] dark:text-[#e1ff00] dark:border-[#e1ff00]"
                              : " text-content border-gray-400"
                          } hover:border-[#3D50EA] hover:text-[#3D50EA] dark:hover:border-[#e1ff00] dark:hover:text-[#e1ff00]`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              </Show>
            </div>

            <Show IF={currentStep == 1}>
              <AiSearchHistory />
            </Show>
          </>
        </Show>
      </div>
    </>
  );
}
