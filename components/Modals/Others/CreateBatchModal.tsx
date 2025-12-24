import {
  CheckMarkIcon,
  CloudDownloadIcon,
  InfoCircleIcon,
} from "@/components/Icons";
import { chunkArray, papaPromise } from "@/utils/functions";
import { ModalProps, Select, Tooltip } from "antd";
import { useEffect, useState } from "react";
import Modal from "../../Customized/Modal";
import Axios from "@/utils/axios";
import Input from "@/components/Customized/Input";
import Switch from "@/components/Customized/Switch";
import { TypeDomainSubmission } from "@/types/portfolio";
import { useMessage } from "@/hooks/useMessage";

interface ImportProductsModalProps extends ModalProps {
  onImportComplete: () => void;
  domains: TypeDomainSubmission[];
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function CreateBatchModal({
  onImportComplete,
  domains,
  ...props
}: ImportProductsModalProps) {
  const message = useMessage();
  const [activateImport, setActivateImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importComplete, setImportComplete] = useState(false);

  const [domainData, setDomainData] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [from, setFrom] = useState(null);
  const [extractContactDetails, setExtractContactDetails] = useState(true);
  const [publisherReplacement, setPublisherReplacement] = useState(true);
  const [explicitBatch, setExplicitBatch] = useState(false);
  const [mode, setMode] = useState("NEW");
  const [format, setFormat] = useState(null);

  const handleImport = async () => {
    if (!!!domainData.length) return;
    message.open({
      key: "batch-upload-loading",
      type: "loading",
      content: `Uploading batch - 0/${domainData.length}`,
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

    for (let i = 0; i < domainData.length; i++) {
      if (typeof domainData[i] === "object" && domainData[i] !== null) {
        // @ts-ignore
        domainData[i] = {
          // @ts-ignore
          ...domainData[i],
          OG_INDEX: i + 1,
        };
      }
    }

    let chunkProcessedCount = 0;
    let chunkSize = 100;
    let delayInMs = 5000;

    const chunks = chunkArray(domainData, chunkSize);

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
                }/${domainData.length}`,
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

    if (
      UploadingPromises.filter((p) => p?.success === true).length ===
      chunks.length
    ) {
      if (mode === "NEW") {
        try {
          await Axios.get(
            `/api/admin/portfolio/batches/trigger-batch-processing?batchId=${createBatchResp?.data?.data?.ID}&blocking=true`
          );
        } catch (error) {
          console.error("Failed to trigger batch processing:", error);
          // Continue with the flow even if this fails
        }
      }
      // update batch transfer status of the domains
      await Axios.post("/api/admin/update-domain-submission-batch-status", {
        IDs: domains?.map((item) => item.ID),
      });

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
      setFormat(null);
      setFrom(null);
      setDomainData([]);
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
    const formattedData: any[] = [];
    const explicitKeywords = [
      "CBD",
      "Cannabis",
      "Adult",
      "Dating",
      "Tobacco",
      "Crypto",
      "Forex",
      "Vape",
      "Gambling",
      "Casino",
    ];

    domains.forEach((item) => {
      formattedData.push({
        DOMAIN: item.DOMAIN,
        BUYING_PRICE: !!item.PRICE ? String(item.PRICE) : null,
        BUYING_PRICE_CURRENCY: item.CURRENCY,
        CATEGORIES: item.NEW_CATEGORIES,
        TAGS: item.NEW_TAGS,
        LANGUAGE: item.LANGUAGE,
        LINK_TYPE: item.LINK_TYPE,
        NOTES: item.NOTES,
        EMAIL: item.EMAIL,
        PHONE: item.PHONE,
        DISCOUNTS: item.DISCOUNTS,
        ADVERTISING_LABELLING: item.ADVERTISING_LABELLING,
        DELIVERY_DAYS: !!item.DELIVERY_DAYS ? String(item.DELIVERY_DAYS) : null,
        GUARANTEED_ONLINE_FOR: item.GUARANTEED_ONLINE_FOR,
        RESELLER: item.IS_RESELLER ? "YES" : "NO",
        IS_OWNER: item.IS_OWNER ? "YES" : "NO",
        EXPLICIT_CONTENT: item.EXPLICIT_SUBJECTS.split(" ,").some((subject) =>
          explicitKeywords.some((keyword) =>
            subject.toLowerCase().includes(keyword.toLowerCase())
          )
        )
          ? "YES"
          : "NO",
        EXPLICIT_SUBJECTS: item.EXPLICIT_SUBJECTS,
        CONTACT_FNAME: item.FNAME,
        CONTACT_LNAME: item.LNAME,
        EXPLICIT_BUYING_PRICE: !!item.EXPLICIT_PRICE
          ? String(item.EXPLICIT_PRICE)
          : null,
      });
    });
    setDomainData(formattedData);
  }, [domains]);

  useEffect(() => {
    if (importing) {
      handleImport();
    }
  }, [importing]);

  useEffect(() => {
    setActivateImport(!!domainData?.length && !!from && !!format && !!mode);
  }, [domainData, from, mode, format]);

  return (
    <Modal
      {...props}
      title="Add sites"
      okButtonProps={{
        className: "bg-primary",
        disabled: !activateImport && !importComplete,
        loading: importing,
      }}
      cancelButtonProps={{ disabled: importing }}
      onOk={() => {
        if (importComplete) {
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
          {props.open && (
            <>
              <div className="grid gap-5">
                <Input
                  placeholder="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <Select
                  options={[
                    "Debarshi",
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
