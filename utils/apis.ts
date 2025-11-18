import Axios from "@/utils/axios";

export const getTlds = async () =>
  await Axios.post("/api/contentlinks/get-options", {
    type: "tlds",
  }).then((res) => res.data?.data);

export const getCategories = async () =>
  await Axios.post("/api/contentlinks/get-options", {
    type: "categories",
  }).then((res) => res.data?.data);

export const getTags = async () =>
  await Axios.post("/api/contentlinks/get-options", {
    type: "tags",
  }).then((res) => res.data?.data);
