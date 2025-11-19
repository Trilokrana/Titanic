import { IFulfillment, IOrder } from "@/types/order";
import { AutoComplete, ModalProps, message } from "antd";
import React, { useEffect, useState } from "react";
import PopupModal from "../Others/PopupModal";
import { cn } from "@/utils/cn";
import FormButton from "@/components/Customized/FormButton";
import { IRecommendedProduct } from "@/types/search";
import Axios from "@/utils/axios";
import styled from "styled-components";

const CustomAutoComplete = styled(AutoComplete)`
  width: 100%;

  input {
    font-size: 14px !important;
    font-weight: 400 !important;
    box-shadow: none !important;
    &::placeholder {
      color: #cecfd280 !important;
    }
  }
  & .ant-select-selection-placeholder {
    color: "#34405480 !important";
  }
`;

interface SendNotRespondingMailModalVisibleProps extends ModalProps {
  order: IFulfillment;
  onDone: (order: IFulfillment, refresh?: boolean) => void;
}

export default function SendNotRespondingMailModalVisible({
  order,
  onDone,
  ...props
}: SendNotRespondingMailModalVisibleProps) {
  const [submitting, setSubmitting] = useState(false);
  const [selectedAlternative, setSelectedAlternative] =
    useState<IRecommendedProduct>({} as IRecommendedProduct);
  const [searchText, setSearchText] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState<
    IRecommendedProduct[]
  >([]);

  const getSearchAutoComplete = async (searchInput: string) => {
    Axios.post("/api/admin/auto-complete-search", {
      search: searchInput,
    }).then((res: any) => {
      if (res.data?.error === null) {
        let results = res.data.data?.filter(
          (r: any) => r?.DOMAIN !== order?.PRODUCT
        );
        setSearchSuggestions(results);
      }
    });
  };

  const getSearchOptions = () => {
    return searchSuggestions.map((item: any) => ({
      value: item.DOMAIN,
      label: (
        <div className="h-[34px] flex items-center gap-[8px]">
          <div
            className={cn(
              "text-16 font-medium flex flex-1 justify-between dark:text-[#fff]"
            )}
          >
            <span>{item.DOMAIN}</span>
          </div>
        </div>
      ),
    }));
  };

  const handleAlternativeSelect = (DOMAIN: String) => {
    const product = searchSuggestions.find((item) => item.DOMAIN === DOMAIN);
    setSelectedAlternative(product || ({} as IRecommendedProduct));
  };

  const handleChooseClick = () => {
    if (selectedAlternative?.DOMAIN) {
      setSubmitting(true);
    }
  };

  const handleProceed = async () => {
    let { error } = await (
      await Axios.post("/api/admin/order/send-alternative-for-pnr", {
        orderId: order.ORDER_ID,
        customerId: order.CUSTOMER_ID,
        alternative: selectedAlternative.DOMAIN,
      })
    ).data;

    if (!!error) {
      console.log(error);
      return message.error(error.message);
    }

    message.success("Alternative sent successfully!");

    setSubmitting(false);
    // @ts-ignore
    props?.onCancel();
    onDone(order, true);
  };

  useEffect(() => {
    let _index = searchSuggestions.findIndex((i) => i.DOMAIN === searchText);

    if (_index > -1) {
      setSelectedAlternative(searchSuggestions[_index]);
    } else {
      setSelectedAlternative({} as IRecommendedProduct);
    }
  }, [searchText]);

  useEffect(() => {
    if (submitting) {
      handleProceed();
    }
  }, [submitting]);

  return (
    // @ts-ignore
    <PopupModal
      {...props}
      className="max-w-[400px!important]"
      noDivider
      header={
        <div>
          <div className={cn("text-18 font-semibold ")}>
            Suggest Alternative
          </div>
          <div className="mt-1 font-normal text-14 text-gray-600">
            You can suggest an alternative to the customer here
          </div>
        </div>
      }
    >
      <>
        <div className="mt-5 mb-1 text-14 text-[#344054]">Publisher Domain</div>
        <CustomAutoComplete
          className="col-span-2 h-[44px] rounded-[8px] border-[#CCCCCC] text-14 text-content"
          options={getSearchOptions()}
          onSelect={(val) => {
            setSearchText(val as string);
            handleAlternativeSelect(val as string);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleChooseClick();
            }
          }}
          value={searchText}
          onSearch={(text) => {
            setSearchText(text);
            getSearchAutoComplete(text);
          }}
          placeholder="Domain"
        />
      </>

      <div className="mt-8 grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={props?.onCancel}
          className="h-[45px] text-16 w-full font-medium rounded-lg flex justify-center items-center bg-white text-[#344054] border border-[#D0D5DD] shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
        >
          Cancel
        </button>
        <FormButton
          type="submit"
          className={cn(
            "h-[45px] text-16 w-full font-medium rounded-lg flex justify-center items-center bg-[#4BC34B] text-white",
            { "opacity-60": !selectedAlternative?.DOMAIN?.length }
          )}
          loading={submitting}
          onClick={handleChooseClick}
        >
          Suggest
        </FormButton>
      </div>
    </PopupModal>
  );
}
