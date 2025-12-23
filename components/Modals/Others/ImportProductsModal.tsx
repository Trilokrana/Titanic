import {
  CheckMarkIcon,
  CloudDownloadIcon,
  InfoCircleIcon,
} from "@/components/Icons";
import { chunkArray, papaPromise } from "@/utils/functions";
import {
  ModalProps,
  Select,
  Tooltip,
  Upload,
  UploadFile,
  UploadProps,
} from "antd";
import { useEffect, useState } from "react";
import Modal from "../../Customized/Modal";
import Axios from "@/utils/axios";
import Input from "@/components/Customized/Input";
import Switch from "@/components/Customized/Switch";
import { useMessage } from "@/hooks/useMessage";
const { Dragger } = Upload;

interface ImportProductsModalProps extends ModalProps {
  onImportComplete: () => void;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ImportProductsModal({
  onImportComplete,
  ...props
}: ImportProductsModalProps) {
  const [csvData, setCsvData] = useState([]);
  const [fileList, setFileList] = useState<UploadFile<any>[]>([]);
  const [activateImport, setActivateImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importComplete, setImportComplete] = useState(false);

  const [title, setTitle] = useState("");
  const [from, setFrom] = useState(null);
  const [extractContactDetails, setExtractContactDetails] = useState(false);
  const [publisherReplacement, setPublisherReplacement] = useState(true);
  const [explicitBatch, setExplicitBatch] = useState(false);
  const [mode, setMode] = useState(null);
  const [format, setFormat] = useState(null);
  const message = useMessage();

  const handleDownload = () => {
    const csvData =
      "DOMAIN,BUYING_PRICE,BUYING_PRICE_CURRENCY,SELLING_PRICE,DISCOUNTS,ADVERTISING_LABELLING,LINK_TYPE,NOTES,RESELLER,EMAIL,PHONE,LANGUAGE,DELIVERY_DAYS,GUARANTEED_ONLINE_FOR,CATEGORIES,TAGS,EXPLICIT_CONTENT,EXPLICIT_SUBJECTS,EXPLICIT_CONTENT_SURCHARGE,EXPLICIT_BUYING_PRICE,EXPLICIT_SELLING_PRICE\n";
    const blob = new Blob([csvData], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    // Create an anchor element and trigger the download
    const a = document.createElement("a");
    a.href = url;
    a.download = "empty_template.csv"; // The filename for downloading
    document.body.appendChild(a); // Required for Firefox
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url); // Clean up to avoid memory leaks
  };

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

      let results: any = await papaPromise(file);

      if (results?.data?.length) {
        let arr = results.data;

        setCsvData(arr);
      } else {
        returnVal = Upload.LIST_IGNORE;
        message.error(`Invalid CSV!`);
      }

      return returnVal;
    },
    onRemove: () => {
      setCsvData([]);
      setActivateImport(false);
    },
  };

  // This is for ui testing purpose, use above function for api implementation
  const handleImport = async () => {
    message.open({
      key: "batch-upload-loading",
      type: "loading",
      content: `Uploading batch - 0/${csvData.length}`,
      duration: 0,
    });

    let createBatchResp = await Axios.post(
      "/api/admin/portfolio/batches/create-batch",
      {
        from,
        format,
        title,
        mode,
        publisherReplacement,
        isExplicit: explicitBatch,
      }
    );

    if (!createBatchResp?.data?.data?.ID) {
      return message.error("Something went wrong!");
    }
    // console.log("createBatchResp", createBatchResp.data.data);

    for (let i = 0; i < csvData.length; i++) {
      if (typeof csvData[i] === "object" && csvData[i] !== null) {
        // @ts-ignore
        csvData[i] = {
          // @ts-ignore
          ...csvData[i],
          OG_INDEX: i + 1,
        };
      }
    }

    let chunkProcessedCount = 0;
    let chunkSize = 100;
    let delayInMs = 5000;

    const chunks = chunkArray(csvData, chunkSize);
    // console.log({ chunks });

    let UploadingPromises = await Promise.all(
      chunks.map((products, index) =>
        delay(index * delayInMs).then(() =>
          Axios.post("/api/admin/portfolio/batches/upload-batch-direct", {
            from,
            format,
            products,
            mode,
            extractContactDetails,
            batchId: createBatchResp?.data?.data?.ID,
          }).then((res) => {
            chunkProcessedCount += 1;

            if (res.data.success) {
              message.open({
                key: "batch-upload-loading",
                type: "loading",
                content: `Uploading batch - ${
                  chunkProcessedCount * chunkSize
                }/${csvData.length}`,
                duration: 0,
              });
            }

            return res.data;
          })
        )
      )
    ).catch((err) => {
      setImporting(false);
      return [];
    });

    // console.log({ UploadingPromises });

    if (
      UploadingPromises.filter((p) => p?.success === true).length ===
      chunks.length
    ) {
      if (mode === "NEW") {
        try {
          const triggerBatchProcessingResp = await Axios.get(
            `/api/admin/portfolio/batches/trigger-batch-processing?batchId=${createBatchResp?.data?.data?.ID}&blocking=true`
          );

          // const triggerBatchProcessingResp = await Axios.get(
          //   "https://faas-fra1-afec6ce7.doserverless.co/api/v1/web/fn-3da09dbc-dfc7-40aa-b361-6a921df18bd5/batch/batch-processing?blocking=true&batchId=" +
          //     createBatchResp?.data?.data?.ID
          // );
          // console.log({ triggerBatchProcessingResp });
        } catch (error) {
          console.error("Failed to trigger batch processing:", error);
          // Continue with the flow even if this fails
        }
      }
      message.open({
        key: "batch-upload-loading",
        type: "success",
        content: "Batch uploaded successfully!",
      });
      //   @ts-ignore
      props?.onCancel();
      onImportComplete();
      setImporting(false);
      setActivateImport(false);
      setCsvData([]);
      setFileList([]);
      setFormat(null);
      setFrom(null);
      setMode(null);
    } else {
      message.open({
        key: "batch-upload-loading",
        type: "error",
        content: "Something went wrong!",
      });
      setImporting(false);
    }
  };

  useEffect(() => {
    if (importing) {
      handleImport();
    }
  }, [importing]);

  useEffect(() => {
    setActivateImport(!!csvData?.length && !!from && !!format && !!mode);
  }, [csvData, from, mode, format]);

  return (
    <Modal
      {...props}
      title="Add sites"
      okButtonProps={{
        className: "bg-grey",
        disabled: !activateImport && !importComplete,
        loading: importing,
      }}
      cancelButtonProps={{ disabled: importing }}
      onOk={() => {
        if (importComplete) {
          // handle 'View new sites' click here

          setImportComplete(false);
          // @ts-ignore
          props?.onCancel();
        } else {
          setImporting(true);
        }
      }}
      onCancel={() => {
        setImportComplete(false);
        // @ts-ignore
        props?.onCancel();
      }}
      okText={!importComplete ? "Import" : "View new sites"}
      cancelText="Cancel"
    >
      {!importComplete ? (
        <>
          <div className="mb-3">
            Please fill out the template CSV and submit the filled CSV below.
            <span
              className="text-primary cursor-pointer"
              onClick={handleDownload}
            >
              {" Click here "}
            </span>
            to download the template.
            <br />
            Do not use commas for the numbers, use point decimal if needed.
          </div>
          <div className="text-gray-500 mb-7">
            Notes:
            <br />
            1. Once the uploading is done, the processing will start in the
            background. You can close the window after the uploading is done.
            <br />
            2. DO NOT leave the window once the uplopading starts, till it
            finishes.
            <br />
            3. Records with no value for Domain column will not be processed
          </div>

          {props.open && (
            <>
              <Dragger {...UploadInputProps} maxCount={1} disabled={importing}>
                <p className="ant-upload-drag-icon flex justify-center items-center">
                  <CloudDownloadIcon />
                </p>
                <p className="ant-upload-text">
                  Click or drag file to this area to upload
                </p>
              </Dragger>
              <div className="mt-[20px] grid gap-5">
                <Input
                  placeholder="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <Select
                  options={[
                    "Sebastian",
                    "Daniel",
                    "Karan",
                    "Matt",
                    "Mats",
                    "Dalia",
                  ].map((m) => ({
                    value: m,
                  }))}
                  className="w-full"
                  size="large"
                  placeholder="Member"
                  value={from}
                  onChange={(v) => setFrom(v)}
                />
                <Select
                  options={[
                    {
                      label: "European Format (10.000,20)",
                      value: "EUROPIAN",
                    },
                    {
                      label: "English Format (10,000.20)",
                      value: "ENGLISH",
                    },
                  ]}
                  className="w-full"
                  size="large"
                  placeholder="Number Format"
                  value={format}
                  onChange={(v) => setFormat(v)}
                />
                <Select
                  options={[
                    {
                      label: "New Products",
                      value: "NEW",
                    },
                    {
                      label: "Existing Products (for price update)",
                      value: "EXISTING",
                    },
                  ]}
                  className="w-full"
                  size="large"
                  placeholder="Mode"
                  value={mode}
                  onChange={(v) => setMode(v)}
                />

                <div className="flex items-center gap-3 text-gray-500">
                  <Switch
                    checked={extractContactDetails}
                    onChange={setExtractContactDetails}
                  />
                  <div>
                    Extract Contact Name & Company Name from E-Mail when not
                    provided.
                  </div>
                </div>

                <div className="flex items-center gap-3 text-gray-500">
                  <Switch checked={explicitBatch} onChange={setExplicitBatch} />
                  <div>Is Explicit Products Batch Upload?</div>
                </div>

                <div className="flex items-center gap-3 text-gray-500">
                  <Switch
                    checked={publisherReplacement}
                    onChange={setPublisherReplacement}
                  />
                  <div className="flex items-center gap-[5px]">
                    Publisher Replacement{" "}
                    <Tooltip title="When this is enabled, publishers will be replaced if a competitor is offering the same product for cheaper than the publisher. Turn this off to prevent the replacement.">
                      <InfoCircleIcon />
                    </Tooltip>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      ) : (
        <>
          <div className="mb-[20px] w-full flex flex-col justify-center items-center">
            <CheckMarkIcon />
            <div className="font-medium mt-2"> Sites Added</div>
            <div>Check sites to add to portfolio</div>
          </div>
        </>
      )}
    </Modal>
  );
}
