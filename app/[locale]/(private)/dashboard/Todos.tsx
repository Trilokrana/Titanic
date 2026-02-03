import Show from "@/components/Others/Show";
import { useRouter } from "@/i18n/routing";
import Axios from "@/utils/axios";
import { extractAcronymsFromURL, howLongAgo } from "@/utils/functions";
import React, { useEffect, useState } from "react";
import { ArrowUpRightSvg } from "./icons";
import { useTranslations } from "next-intl";
import { FaceSmileIcon } from "@/components/Icons";
import Link from "next/link";
import { Spin } from "antd";
import { ActivityConfigs } from "@/data/activities";
import { IActivityLog } from "@/types/order";

interface ITodo {
  ID: string;
  CREATED_AT: Date;
  ACTIVITY_TYPE: string;
  ORDER_ID: string;
  ACTIVITY_STATUS: string;
  SEEN: boolean;
  ACTIVITY_REASON: string | null;
  PRODUCT: string;
}

const statusColors: any = {
  COMPLETED: "#369F17",
  IN_PROGRESS: "#198CFF",
  ACTION_REQUIRED: "#F08700",
  PENDING: "#98A2B3",
};

const Todos = () => {
  const router = useRouter();
  const t = useTranslations("global");
  const [todos, setTodos] = useState<ITodo[]>([]);
  const [loadingTodos, setLoadingTodos] = useState(false);

  const getConfigTitle = (activity: IActivityLog) => {
    let title = activity.ACTIVITY_TYPE + "_" + activity.ACTIVITY_STATUS;
    if (activity.ACTIVITY_REASON?.length) {
      title += "_" + activity.ACTIVITY_REASON;
    }
    return title;
  };

  const handleTodoClick = (todo: ITodo) => {
    Axios.post("/api/v2/customer/mark-activity-seen", {
      activityId: todo.ID,
    });
    router.push(`/orders/${todo.ORDER_ID}`);
  };

  const fetchTodos = async () => {
    try {
      setLoadingTodos(true);
      setTodos([]);
      const res = await Axios.get(`/api/v2/dashboard/get-dashboard-todos`);
      setTodos(res.data.todos);
    } catch (error) {
      console.error("Error fetching todos:", error);
    } finally {
      setLoadingTodos(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  return (
    <div className="col-span-1 rounded-[20px] bg-white p-8 min-h-[600px]">
      {/* TODOS HEADER */}
      <div className="flex items-center justify-between">
        <div className="font-medium text-[24px] leading-[100%] text-[#2B456B]">
          Todos
        </div>
      </div>
      {/* TODOS LIST */}
      <Show IF={!loadingTodos && todos.length > 0}>
        <div className="mt-6 divide-y divide-[#EAECF0]">
          {todos.map((todo, i) => (
            <div
              key={i}
              className="py-6 cursor-pointer"
              onClick={() => handleTodoClick(todo)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-4">
                  <div className="relative">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F8FA] text-[14px] leading-6 font-semibold text-[#2B456B]">
                      {extractAcronymsFromURL(todo.PRODUCT)}
                    </div>
                    {!todo.SEEN && (
                      <span className="absolute bottom-2 left-0 h-[10px] w-[10px] rounded-full bg-[#3E4FEA] ring-2 ring-white" />
                    )}
                  </div>

                  <div>
                    <div className="text-[16px] font-semibold leading-6 text-[#2B456B]">
                      {todo.PRODUCT}
                    </div>
                    <div className="text-[14px] leading-6 text-[#475467]">
                      {todo.ORDER_ID}
                    </div>
                  </div>
                </div>

                <span className="h-4 leading-4 text-[16px] text-[#667085]">
                  {howLongAgo(todo.CREATED_AT)}
                </span>
              </div>

              <div className="mt-3 text-[14px] leading-6 text-[#2B456B]">
                <span>
                  {/* @ts-ignore */}
                  {t(ActivityConfigs?.[getConfigTitle(todo)]?.title)}
                </span>
                {": "}
                <span
                  className={`inline-flex items-center gap-1 font-medium`}
                  style={{ color: statusColors[todo.ACTIVITY_STATUS] }}
                >
                  {t(todo.ACTIVITY_STATUS.toUpperCase())}
                  <ArrowUpRightSvg />
                </span>
              </div>
            </div>
          ))}
        </div>
      </Show>
      <Show IF={!loadingTodos && todos.length === 0}>
        <div className="py-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-4">
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F8FA] text-[14px] leading-6 font-semibold text-[#2B456B]">
                  <FaceSmileIcon />
                </div>
                <span className="absolute bottom-2 left-0 h-[10px] w-[10px] rounded-full bg-[#3E4FEA] ring-2 ring-white" />
              </div>

              <div>
                <div className="text-[16px] font-semibold leading-6 text-[#2B456B]">
                  {t("YOU_HAVE_NO_TODOS_YET")}
                </div>
                <div className="text-[14px] leading-6 text-[#475467]">
                  {t("MAKE_YOUR_FIRST_PURCHASE_FOR_ACTIVITY")}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 text-[14px] leading-6 text-[#2B456B] mb-4">
            <span>{t("VIEW_OUR")} </span>
            <Link href="/backlinks">
              <span className={`inline-flex items-center gap-1 font-medium`}>
                product portfolio
                <ArrowUpRightSvg />
              </span>
            </Link>
          </div>

          <hr />
        </div>
      </Show>
      <Show IF={loadingTodos}>
        <div className="flex justify-center items-center h-full">
          <Spin />
        </div>
      </Show>
    </div>
  );
};

export default Todos;
