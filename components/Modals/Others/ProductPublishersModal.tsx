import Modal from "@/components/Customized/Modal";
import { CopyIcon, ExportIcon2 } from "@/components/Icons";
import { IProduct } from "@/types/product";
import Axios from "@/utils/axios";
import { createAndOpenLink } from "@/utils/functions";
import { InputNumber, message, ModalProps, Popover, Skeleton } from "antd";
import { cn } from "@/utils/cn";
import copy from "copy-to-clipboard";
import React, { useEffect, useState } from "react";
import Show from "@/components/Others/Show";
import Button from "@/components/Customized/Button";

interface ProductPublishersModalProps extends ModalProps {
  product: IProduct;
  onUpdate: () => void;
}

const ProductPublishersModal = ({
  product,
  onUpdate,
  ...props
}: ProductPublishersModalProps) => {
  const [isPublishersLoading, setIsPublishersLoading] =
    useState<boolean>(false);
  const [publisherLoading, setPublisherLoading] = useState<any | null>(null);
  const [publishers, setPublishers] = useState<any[]>([]);
  const [publisherToEdit, setPublisherToEdit] = useState<any | null>(null);

  // Methods
  const fetchPublishers = async () => {
    setIsPublishersLoading(true);
    try {
      const res = await Axios.post(
        "/api/admin/portfolio/get-publishers-by-domain",
        {
          domain: product?.DOMAIN,
          pageSize: 10,
        }
      );
      setPublishers(res.data.data);
    } catch (error: any) {
      return message.error(error.message);
    } finally {
      setIsPublishersLoading(false);
    }
  };

  const updatePublisherOffer = async (publisherOfferId: string) => {
    setPublisherLoading(publisherOfferId);
    try {
      const res = await Axios.post(
        "/api/admin/portfolio/publishers/update-publisher-offer-old",
        {
          DOMAIN: product?.DOMAIN,
          publisherOfferId,
          BUYING_PRICE: publisherToEdit?.BUYING_PRICE,
        }
      );
      if (res.data.error) {
        return message.error(res.data.error);
      }
      message.success("Publisher offer updated successfully");
      setPublisherToEdit(null);
      onUpdate();
      // @ts-ignore
      props?.onCancel();
    } catch (error: any) {
      return message.error(error.message);
    } finally {
      setPublisherLoading(null);
    }
  };
  //berufsunfähigkeitsversicherung.de

  useEffect(() => {
    if (product?.DOMAIN) fetchPublishers();
  }, [product]);

  return (
    <Modal
      {...props}
      title={
        <div className="flex items-center">
          Publishers for- {product?.DOMAIN}
        </div>
      }
      onCancel={() => {
        // @ts-ignore
        props?.onCancel();
      }}
      maskClosable={false}
      footer={null}
    >
      {isPublishersLoading ? (
        <>
          {Array.from({ length: 2 }).map((_, i) => (
            <div className="border mb-3 rounded-lg p-3" key={i}>
              <Skeleton />
            </div>
          ))}
        </>
      ) : (
        <>
          {publishers?.length
            ? publishers.map((publisher, index) => (
                <div
                  key={publisher?.ID}
                  className={cn("border mb-3 rounded-lg p-3")}
                >
                  <div className="flex items-center gap-3 justify-between">
                    <div className="flex-1 flex justify-between gap-2 items-center text-xl font-semibold leading-7 text-gray-900">
                      <div className="self-stretch">
                        {publisher?.COMPANY_NAME}
                      </div>
                      {/* <Show IF={index === 0}>
                        <div className="shrink-0 self-stretch my-auto w-2 h-2 bg-green-500 rounded-full" />
                      </Show> */}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 mt-3.5 font-medium leading-5 text-slate-800">
                    <div className="flex flex-col flex-1">
                      <div>
                        <span className="font-bold">Contact:</span>{" "}
                        {`${publisher?.CONTACTS[0]?.FNAME || ""} ${
                          publisher?.CONTACTS[0]?.LNAME || ""
                        }`.trim()}
                      </div>
                      <div className="flex items-center gap-[5px] mt-2">
                        <div className="">
                          <span className="font-bold">Phone Number: </span>
                          {publisher?.CONTACTS[0]?.PHONE}
                        </div>
                        {publisher.PHONES?.length > 1 && (
                          <Popover
                            overlayStyle={{ border: "none" }}
                            placement="right"
                            content={
                              <div className="grid gap-y-1">
                                {publisher.PHONES?.map((v: any) => (
                                  <div
                                    key={v}
                                    className="flex items-center gap-[6px]"
                                  >
                                    <span>{v}</span>
                                    <CopyIcon
                                      className="stroke-[0.5px] h-[12px] w-[12px] stroke-[#475467] hover:opacity-60"
                                      onClick={() => copy(v)}
                                    />
                                    <ExportIcon2
                                      className="stroke-[2px] h-[10px] w-[10px] stroke-[#475467] hover:opacity-60"
                                      onClick={() => createAndOpenLink(v)}
                                    />
                                  </div>
                                ))}
                              </div>
                            }
                          >
                            <span className="h-[16px] px-[6px] text-[10px] rounded-full bg-[#D9D9D9] flex items-center justify-center font-bold cursor-pointer">
                              +{publisher.PHONES.length - 1}
                            </span>
                          </Popover>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-[5px]">
                      <div className="">
                        <span className="font-bold">Email:</span>{" "}
                        <span className="">
                          {publisher?.CONTACTS[0]?.EMAIL}
                        </span>
                      </div>

                      {publisher.EMAILS?.length > 1 && (
                        <EmailPopover publisher={publisher} />
                      )}
                    </div>
                    <div>
                      <span className="font-bold">Buying Price:</span>{" "}
                      {publisher?.BUYING_PRICE}
                    </div>
                  </div>
                  <Show IF={publisherToEdit?.ID !== publisher?.ID}>
                    <div className="flex gap-3 mt-3.5 leading-[143%]">
                      <button
                        className="font-semibold text-indigo-500"
                        onClick={() => {
                          setPublisherToEdit(publisher);
                        }}
                      >
                        Update buying price
                      </button>
                    </div>
                  </Show>
                  <Show IF={publisherToEdit?.ID === publisher?.ID}>
                    <div className="flex gap-2 mt-3.5 leading-[143%]">
                      <InputNumber
                        min={1}
                        value={publisherToEdit?.BUYING_PRICE}
                        onChange={(val) => {
                          setPublisherToEdit({
                            ...publisher,
                            BUYING_PRICE: val,
                          });
                        }}
                      />
                      <Button
                        type="primary"
                        loading={publisherLoading === publisher?.ID}
                        onClick={() => {
                          updatePublisherOffer(publisher?.ID);
                        }}
                      >
                        Save
                      </Button>
                      <Button
                        type="default"
                        onClick={() => {
                          setPublisherToEdit(null);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </Show>
                </div>
              ))
            : "No Publishers Found. Please add one."}
        </>
      )}
    </Modal>
  );
};

export default ProductPublishersModal;

const EmailPopover = ({ publisher }: { publisher: any }) => {
  const [hoveredEmail, setHoveredEmail] = useState<string | null>(null);

  return (
    <Popover
      overlayStyle={{ border: "none" }}
      placement="right"
      content={
        <div className="grid gap-y-1">
          {publisher.EMAILS?.map((v: string) => (
            <div
              key={v}
              className="flex items-center gap-[12px]"
              onMouseEnter={() => setHoveredEmail(v)}
              onMouseLeave={() => setHoveredEmail(null)}
            >
              <span>{v}</span>
              <div className="min-w-[30px]">
                {hoveredEmail === v && (
                  <div className="flex items-center gap-[6px]">
                    <CopyIcon
                      className="stroke-[0.5px] h-[12px] w-[12px] stroke-[#475467] hover:opacity-60 cursor-pointer"
                      onClick={() => copy(v)}
                    />
                    <ExportIcon2
                      className="stroke-[2px] h-[10px] w-[10px] stroke-[#475467] hover:opacity-60 cursor-pointer"
                      onClick={() => createAndOpenLink(v)}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      }
    >
      <span className="h-[16px] px-[6px] text-[10px] rounded-full bg-[#D9D9D9] flex items-center justify-center font-bold cursor-pointer">
        +{publisher.EMAILS.length - 1}
      </span>
    </Popover>
  );
};
