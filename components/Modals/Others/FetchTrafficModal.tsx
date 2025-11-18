import Axios from "@/utils/axios";
import { chunkArray, papaPromise2 } from "@/utils/functions";
import { message, ModalProps, Upload, UploadFile, UploadProps } from "antd";
import React, { useEffect, useState } from "react";
import {
  AhrefsIcon,
  CheckMarkIcon,
  CloudDownloadIcon,
} from "@/components/Icons";
import Modal from "../../Customized/Modal";
const { Dragger } = Upload;

export default function FetchTrafficModal({ ...props }: ModalProps) {
  const [csvData, setCsvData] = useState([]);
  const [fileList, setFileList] = useState<UploadFile<any>[]>([]);
  const [activateImport, setActivateImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [trafficData, setTrafficData] = useState([]);

  const UploadInputProps: UploadProps = {
    name: "FILES",
    multiple: false,
    accept: ".CSV",
    fileList: fileList,
    onChange: (info) => {
      setFileList(info.fileList);
    },
    // @ts-ignore
    customRequest: ({ onSuccess }) => onSuccess("ok"),
    beforeUpload: async (file) => {
      let returnVal: any = true;

      try {
        let results: any = await papaPromise2(file);

        if (
          (results.meta.fields?.includes("DOMAIN") ||
            results.meta.fields?.includes("domain") ||
            results.meta.fields?.includes("Domain")) &&
          results?.data?.length
        ) {
          let arr = results.data;

          setCsvData(arr);
          setActivateImport(true);
        } else {
          returnVal = Upload.LIST_IGNORE;
          message.error(`Invalid CSV!`);
        }
      } catch (error: any) {
        returnVal = Upload.LIST_IGNORE;
        message.error(`Error parsing CSV: ${error.message}`);
      }

      return returnVal;
    },
    onRemove: () => {
      setCsvData([]);
      setActivateImport(false);
    },
  };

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
      link.setAttribute("download", "traffic.csv");

      // Append the link to the DOM
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleFetchTraffic = async () => {
    setTrafficData([]);
    let productChunks = chunkArray(csvData, 100);

    try {
      const allResults = [];

      for (const chunk of productChunks) {
        const response = await Axios.post(
          "/api/admin/fetch-traffic",
          { products: chunk },
          {
            headers: {
              "Content-Type": "application/json; charset=utf-8",
            },
          }
        );

        if (response.data.errors.length) {
          message.warning("There are some errors with some domains!");
        }
        if (response.data.trafficData.length) {
          allResults.push(...response.data.trafficData);
        }
      }

      if (allResults.length) {
        // @ts-ignore
        setTrafficData(allResults);
      } else {
        message.warning("Traffic data not available");
      }
    } catch (error) {
      message.error("Something went wrong!");
    } finally {
      setActivateImport(false);
      setCsvData([]);
      setFileList([]);
      setImporting(false);
    }
  };

  useEffect(() => {
    if (importing) {
      handleFetchTraffic();
    }
  }, [importing]);

  return (
    <Modal
      {...props}
      title={
        <div className="flex items-center">
          <span>Examine sites</span>
          <AhrefsIcon className="absolute right-[72px]" />
        </div>
      }
      okButtonProps={{
        className: "bg-primary",
        disabled: !activateImport && !trafficData.length,
        loading: importing,
      }}
      cancelButtonProps={{ disabled: importing }}
      onOk={() => {
        if (trafficData.length) {
          downloadTrafficCSV(trafficData);
          setTrafficData([]);
        } else {
          setImporting(true);
        }
      }}
      onCancel={() => {
        setTrafficData([]);
        // @ts-ignore
        props?.onCancel();
      }}
      okText={trafficData.length ? "Download" : "Import"}
      cancelText="Cancel"
      maskClosable={false}
    >
      {trafficData.length === 0 ? (
        <>
          <div className="mb-[20px]">
            Please upload the CSV file with a column labeled as 'DOMAIN'.
          </div>

          {props.open && (
            <Dragger {...UploadInputProps} maxCount={1} disabled={importing}>
              <p className="ant-upload-drag-icon flex justify-center items-center">
                <CloudDownloadIcon />
              </p>
              <p className="ant-upload-text">
                Click or drag file to this area to upload
              </p>
            </Dragger>
          )}
        </>
      ) : (
        <>
          <div className="mb-[20px] w-full flex flex-col justify-center items-center">
            <CheckMarkIcon />
            <div className="font-medium mt-2"> Sites Checked</div>
            <div>Download the CSV to view results</div>
          </div>
        </>
      )}
    </Modal>
  );
}
