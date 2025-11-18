import Axios from "@/utils/axios";
import { message, ModalProps, Input } from "antd";
import React, { useEffect, useState } from "react";
import Modal from "../../Customized/Modal";
import { extractDomain } from "@/utils/functions";
const { TextArea } = Input;

export default function FetchDomainDataModal({ ...props }: ModalProps) {
  const [domains, setDomains] = useState("");
  const [activateImport, setActivateImport] = useState(false);
  const [fetching, setFetching] = useState(false);

  const domainsArray = domains
    ?.split(/[\s,]+/)
    .map((item) => extractDomain(item.trim()));

  const downloadTrafficCSV = (array: { [key: string]: string }[]) => {
    if (array.length === 0) return;

    // Create the CSV header row with the first letter of each key converted to uppercase
    const headers =
      Object.keys(array[0])
        .map((key) => key.charAt(0).toUpperCase() + key.slice(1))
        .join(",") + "\n";

    // Initialize the CSV content with the headers
    let csv = headers;

    // Iterate through each item to create CSV rows
    array.forEach((item) => {
      let row = Object.values(item)
        .map((value) => {
          // Escape double quotes by replacing them with two double quotes and wrap the value in double quotes
          if (
            typeof value === "string" &&
            (value.includes(",") || value.includes("\n") || value.includes('"'))
          ) {
            value = `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        })
        .join(",");
      csv += row + "\n";
    });

    // Create a blob from the CSV string
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });

    // Create a link element
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "prices.csv");

      // Append the link to the DOM
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleFetchDomainData = async () => {
    try {
      await Axios.post("/api/admin/fetch-domain-data", {
        domains: domainsArray,
      }).then((res) => {
        if (res.data.length) {
          message.success("Traffic fetched successfully!");
          downloadTrafficCSV(res.data);
        } else {
          message.warning("Traffic data not available");
        }
        // @ts-ignore
        props?.onCancel();
        setActivateImport(false);
        setDomains("");
      });
    } catch (error) {
      message.error("Something went wrong!");
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDomains(e.target.value);
    setActivateImport(e.target.value.trim() !== "");
  };

  useEffect(() => {
    if (fetching) {
      handleFetchDomainData();
    }
  }, [fetching]);

  return (
    <Modal
      {...props}
      title="Get Linkbroker domain data"
      okButtonProps={{
        className: "bg-primary",
        disabled: !activateImport,
        loading: fetching,
      }}
      cancelButtonProps={{ disabled: fetching }}
      onOk={() => setFetching(true)}
      okText="Fetch"
      cancelText="Cancel"
    >
      <div className="mb-[20px]">
        Enter a list of domains below, separated by commas. You will receive a
        CSV file containing our prices from the app, metrics (traffic, DR and
        R/L Ratio), tags, and categories from our app.
      </div>

      <TextArea
        rows={4}
        placeholder="Paste here a list of domains"
        value={domains}
        onChange={handleChange}
      />

      <div className="mt-2">Separate domains by a comma</div>
    </Modal>
  );
}
