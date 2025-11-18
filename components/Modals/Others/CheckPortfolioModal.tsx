import Axios from "@/utils/axios";
import { chunkArray, papaPromise2 } from "@/utils/functions";
import { message, ModalProps, Upload, UploadFile, UploadProps } from "antd";
import React, { useEffect, useState } from "react";
import { CheckMarkIcon, CloudDownloadIcon } from "@/components/Icons";
import Modal from "../../Customized/Modal";
const { Dragger } = Upload;

export default function CheckPortfolioModal({ ...props }: ModalProps) {
  const [csvData, setCsvData] = useState([]);
  const [fileList, setFileList] = useState<UploadFile<any>[]>([]);
  const [activateImport, setActivateImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [existingDomains, setExistingDomains] = useState([]);
  const [nonExistingDomains, setNonExistingDomains] = useState([]);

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

  const handleDownload = (
    existingDomains: {
      DOMAIN: string;
      PRICE: number;
      EK: number;
      ORDERS: number;
    }[],
    nonExistingDomains: string[]
  ) => {
    // Download existing domains with full details
    const downloadExistingCSV = () => {
      if (existingDomains.length === 0) return;

      const headers = Object.keys(existingDomains[0]).join(",") + "\n";
      const rows = existingDomains
        .map((item) =>
          Object.values(item)
            .map((value) => {
              if (
                typeof value === "string" &&
                (value.includes(",") ||
                  value.includes("\n") ||
                  value.includes('"'))
              ) {
                return `"${value.replace(/"/g, '""')}"`;
              }
              return value;
            })
            .join(",")
        )
        .join("\n");

      const csvContent = headers + rows;
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "existing_domains.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    };

    // Download non-existing domains as just a list
    const downloadNonExistingCSV = () => {
      if (nonExistingDomains.length === 0) return;

      const headers = "DOMAIN\n";
      const rows = nonExistingDomains.map((d) => `"${d}"`).join("\n");
      const csvContent = headers + rows;
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "non_existing_domains.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    };

    // Trigger both downloads
    downloadExistingCSV();
    downloadNonExistingCSV();
  };

  const fetchData = async () => {
    setExistingDomains([]);
    let productChunks = chunkArray(csvData, 100);

    try {
      const allExistingDomains = [];
      const allNonExistingDomains = [];

      for (const chunk of productChunks) {
        const response = await Axios.post(
          "/api/admin/fetch-portfolio",
          { products: chunk },
          {
            headers: {
              "Content-Type": "application/json; charset=utf-8",
            },
          }
        );

        if (response.data.existingDomains.length) {
          allExistingDomains.push(...response.data.existingDomains);
        }
        if (response.data.nonExistingDomains.length) {
          allNonExistingDomains.push(...response.data.nonExistingDomains);
        }
      }

      // @ts-ignore
      setExistingDomains(allExistingDomains);
      // @ts-ignore
      setNonExistingDomains(allNonExistingDomains);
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
      fetchData();
    }
  }, [importing]);

  return (
    <Modal
      {...props}
      title={
        <div className="flex items-center">
          <span>Check portfolio</span>
        </div>
      }
      okButtonProps={{
        className: "bg-primary",
        disabled: !activateImport && !existingDomains.length,
        loading: importing,
      }}
      cancelButtonProps={{ disabled: importing }}
      onOk={() => {
        if (existingDomains.length || nonExistingDomains.length) {
          handleDownload(existingDomains, nonExistingDomains);
          setExistingDomains([]);
          setNonExistingDomains([]);
        } else {
          setImporting(true);
        }
      }}
      onCancel={() => {
        setExistingDomains([]);
        setNonExistingDomains([]);
        // @ts-ignore
        props?.onCancel();
      }}
      okText={
        existingDomains.length || nonExistingDomains.length
          ? "Download"
          : "Check"
      }
      cancelText="Cancel"
      maskClosable={false}
    >
      {existingDomains.length === 0 ? (
        <>
          <div className="mb-[10px]">
            Please upload the CSV file with a column labeled as 'DOMAIN'.
          </div>

          <div className="mb-[20px]">
            It will download two CSVs. One will contain the domains those are
            already exists in our portfolio & another will conatin domains those
            are not currently in our portfolio.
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
