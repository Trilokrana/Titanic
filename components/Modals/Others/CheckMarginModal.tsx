import Axios from "@/utils/axios";
import { chunkArray, papaPromise2 } from "@/utils/functions";
import { message, ModalProps, Upload, UploadFile, UploadProps } from "antd";
import React, { useEffect, useState } from "react";
import { CheckMarkIcon, CloudDownloadIcon } from "@/components/Icons";
import Modal from "../../Customized/Modal";
const { Dragger } = Upload;

export default function CheckMarginModal({ ...props }: ModalProps) {
  const [csvData, setCsvData] = useState([]);
  const [fileList, setFileList] = useState<UploadFile<any>[]>([]);
  const [activateImport, setActivateImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [marginData, setMarginData] = useState([]);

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
      link.setAttribute("download", "products.csv");

      // Append the link to the DOM
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleFetchMargin = async () => {
    setMarginData([]);
    let productChunks = chunkArray(csvData, 100);

    try {
      const allResults = [];

      for (const chunk of productChunks) {
        const response = await Axios.post(
          "/api/admin/fetch-margin",
          { products: chunk },
          {
            headers: {
              "Content-Type": "application/json; charset=utf-8",
            },
          }
        );

        if (response.data.marginData.length) {
          allResults.push(...response.data.marginData);
        }
      }

      if (allResults.length) {
        // @ts-ignore
        setMarginData(allResults);
      } else {
        message.warning("Traffic data not available");
      }
    } catch (error) {
      console.log(error);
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
      handleFetchMargin();
    }
  }, [importing]);

  return (
    <Modal
      {...props}
      title={
        <div className="flex items-center">
          <span>Examine product margin</span>
        </div>
      }
      okButtonProps={{
        className: "bg-primary",
        disabled: !activateImport && !marginData.length,
        loading: importing,
      }}
      cancelButtonProps={{ disabled: importing }}
      onOk={() => {
        if (marginData.length) {
          downloadTrafficCSV(marginData);
          setMarginData([]);
        } else {
          setImporting(true);
        }
      }}
      onCancel={() => {
        setMarginData([]);
        // @ts-ignore
        props?.onCancel();
      }}
      okText={marginData.length ? "Download" : "Import"}
      cancelText="Cancel"
      maskClosable={false}
    >
      {marginData.length === 0 ? (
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
