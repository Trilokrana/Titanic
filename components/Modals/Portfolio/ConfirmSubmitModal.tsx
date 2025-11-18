import Modal from "@/components/Customized/Modal";
import { ModalProps, Spin, message } from "antd";
import React, { useEffect, useState } from "react";
import { Inter } from "next/font/google";
import { useSearchParams } from "next/navigation";
import Axios from "@/utils/axios";

const inter = Inter({ subsets: ["latin"] });

interface ConfirmSubmitModalProps extends ModalProps {
  apiData: any;
  onDone: () => void;
}

export default function ConfirmSubmitModal({
  apiData,
  onDone,
  ...props
}: ConfirmSubmitModalProps) {
  const { get } = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [batchSubmissionDetails, setBatchSubmissionDetails] = useState({
    NEW: 0,
    OVERWRITE: 0,
    TOTAL: 0,
    FILTERED: 0,
  });

  const fetchBatchSubmissionDetails = async () => {
    let resp = await Axios.post("/api/admin/portfolio/get-submission-details", {
      ...apiData,
    });

    if (resp.data?.data?.NEW !== undefined) {
      setBatchSubmissionDetails(resp.data?.data);
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    let resp = await Axios.post("/api/admin/portfolio/submit-products", {
      ...apiData,
    });

    setSubmitting(false);
    if (resp.data?.SUCCESS > 0) {
      message.success("Upload successful!");
      onDone();
    } else {
      message.error("Something went wrong!");
    }
  };

  useEffect(() => {
    if (loading) {
      fetchBatchSubmissionDetails();
    }
  }, [loading]);

  useEffect(() => {
    if (submitting) {
      handleSubmit();
    }
  }, [submitting]);

  useEffect(() => {
    if (!props?.open) setLoading(true);
  }, [open]);

  return (
    <Modal
      {...props}
      width={400}
      className={inter.className}
      styles={{
        body: {
          paddingTop: 15,
          paddingBottom: 15,
        },
      }}
      okButtonProps={{
        className: "bg-primary",
        disabled: loading || batchSubmissionDetails.TOTAL === 0,
        loading: submitting,
      }}
      okText="Submit"
      cancelText="Back"
      onOk={() => setSubmitting(true)}
      title={
        <>
          <div className="text-18 text-[#101828] font-semibold">
            Submit new sites
          </div>
          <div className="mt-1 text-14 leading-20 font-normal text-[#475467]">
            Are you sure you want to submit these sites?
            <br />
            You will add:
          </div>
        </>
      }
    >
      {!loading ? (
        <div className="text-12 text-[#475467] font-bold flex flex-col gap-[10px]">
          <div className="flex justify-between items-center">
            <span>New products</span>
            <span>{batchSubmissionDetails.NEW}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Overwrite existing products/prices</span>
            <span>{batchSubmissionDetails.OVERWRITE}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Total products</span>
            <span>{batchSubmissionDetails.TOTAL}</span>
          </div>
          <div className="flex justify-between items-center">
            <span>Products that won't get submitted</span>
            <span className="text-[#F80]">
              {batchSubmissionDetails.FILTERED}
            </span>
          </div>
        </div>
      ) : (
        <div className="h-[200px] flex justify-center items-center">
          <Spin />
        </div>
      )}
    </Modal>
  );
}
