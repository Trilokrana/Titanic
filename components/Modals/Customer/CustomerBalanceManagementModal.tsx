import React, { useEffect, useState } from "react";
import { ModalProps } from "flowbite-react";
import { cn } from "@/utils/cn";
import { ICustomerAdmin as ICustomer } from "@/types/customer";
import { EuroCircleIcon } from "@/components/Icons";
import { message } from "antd";
import FormButton from "../../Customized/FormButton";
import Axios from "@/utils/axios";
import Input from "@/components/Customized/Input";
import Select from "@/components/Customized/Select";
import { useFormik } from "formik";
import * as Yup from "yup";
import Modal from "@/components/Customized/Modal";

const { TextArea } = Input;

interface CustomerBalanceManagementModalProps extends ModalProps {
  customer: ICustomer;
  onSuccess: (updatedCustomer: ICustomer) => void;
}

const TRANSACTION_TYPES = [
  {
    label: (
      <div>
        <span className="font-semibold">Joining Bonus</span> (Reward the client
        for joining our platform)
      </div>
    ),
    value: "JOINING_BONUS",
  },
  {
    label: (
      <div>
        <span className="font-semibold">Top Up</span> (Add balance for a client
        who is not on a subscription)
      </div>
    ),
    value: "TOP_UP",
  },
  {
    label: (
      <div>
        <span className="font-semibold">Balance Package Top Up</span>
      </div>
    ),
    value: "BALANCE_PACKAGE_TOP_UP",
  },
  {
    label: (
      <div>
        <span className="font-semibold">
          Bonus (from Balance Package Top Up)
        </span>
      </div>
    ),
    value: "BALANCE_PACKAGE_NEW_YEAR_BONUS",
  },
  {
    label: (
      <div>
        <span className="font-semibold">Bonus</span> (Provide compensation or
        reward balance, etc., without a client payment.)
      </div>
    ),
    value: "BONUS",
  },
  {
    label: (
      <div>
        <span className="font-semibold">Subscription Payment</span> (Add balance
        for a client with an active subscription)
      </div>
    ),
    value: "SUBSCRIPTION_BONUS",
  },
  {
    label: (
      <div>
        <span className="font-semibold">Withdrawal</span> (Process a balance
        withdrawal request for the client)
      </div>
    ),
    value: "WITHDRAWAL",
  },
];

export default function CustomerBalanceManagementModal({
  customer,
  onSuccess,
  ...props
}: CustomerBalanceManagementModalProps) {
  const formik = useFormik({
    initialValues: {
      TRANSACTION_TYPE: "",
      AMOUNT: "",
      NOTES: "",
    },
    validationSchema: Yup.object().shape({
      TRANSACTION_TYPE: Yup.string()
        .oneOf(
          TRANSACTION_TYPES.map((type) => type.value),
          "Invalid transaction type"
        )
        .required("Transaction type is required"),
      AMOUNT: Yup.number()
        .required("Amount is required")
        .positive("Amount must be a positive number")
        .test("balance", "Insufficient balance", function (value) {
          const { TRANSACTION_TYPE } = this.parent;
          if (TRANSACTION_TYPE === "WITHDRAWAL") {
            return value <= customer.BALANCE;
          }
          return true;
        }),
      NOTES: Yup.string().when("TRANSACTION_TYPE", {
        is: "TOP_UP",
        then: (schema) => schema.required("Notes are required for Top Up"),
        otherwise: (schema) => schema.notRequired(),
      }),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const res = await Axios.post(`/api/admin/update-customer-balance`, {
          CUSTOMER_ID: customer.ID,
          ...values,
        });
        onSuccess(res.data?.customer);
        message.success("Balance updated successfully!");
        // @ts-ignore
        props?.onClose();
      } catch (error: any) {
        message.error(error.message);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const balanceAfterTransaction =
    formik.values.TRANSACTION_TYPE === "WITHDRAWAL"
      ? Math.max(0, customer.BALANCE - Number(formik.values.AMOUNT))
      : customer.BALANCE + Number(formik.values.AMOUNT);

  return (
    <Modal
      open={props?.show}
      onCancel={props.onClose}
      width={640}
      title={
        <div className="flex items-center gap-5">
          <div className="p-4 border rounded-lg">
            <EuroCircleIcon />
          </div>
          <div>
            <div className={cn("text-18 font-semibold text-gray-900")}>
              Balance Management
            </div>
            <div className="text-14 text-gray-600 whitespace-nowrap">
              Update customer's balance
            </div>
          </div>
        </div>
      }
      footer={
        <div className="w-full grid grid-cols-2 gap-4">
          <button
            type="button"
            disabled={formik.isSubmitting}
            onClick={props?.onClose}
            className="h-[50px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-white text-gray-700 border border-[#D0D5DD] shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
          >
            Cancel
          </button>
          <FormButton
            loading={formik.isSubmitting}
            onClick={() => formik.handleSubmit()}
            className="h-[50px] text-16 w-full font-semibold rounded-lg flex justify-center items-center bg-primary text-white "
          >
            Save
          </FormButton>
        </div>
      }
    >
      <div className="text-16 leading-24 mt-4 mb-8 space-y-4">
        <div className="space-y-1">
          <label className="text-content font-medium mb-4 text-sm">
            Transaction Type*
          </label>
          <Select
            id="TRANSACTION_TYPE"
            placeholder="Select Type"
            size="large"
            className="border-0 bg-transparent text-gray-900 text-16 leading-24 font-medium rounded-lg outline-none shadow-none focus:border-0 focus:outline-none block w-full"
            style={{ border: "none" }}
            onChange={(val) => formik.setFieldValue("TRANSACTION_TYPE", val)}
            onBlur={formik.handleBlur}
          >
            {TRANSACTION_TYPES.map((item, i) => (
              <Select.Option value={item.value}>{item.label}</Select.Option>
            ))}
          </Select>
          {formik.touched.TRANSACTION_TYPE && formik.errors.TRANSACTION_TYPE ? (
            <div className="text-red-500 text-xs ml-3">
              {formik.errors.TRANSACTION_TYPE}
            </div>
          ) : null}
        </div>
        <div className="space-y-1">
          <label className="text-content font-medium mb-4 text-sm">
            Amount*
          </label>
          <Input
            id="AMOUNT"
            type="number"
            size="large"
            placeholder="XX"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.AMOUNT}
          />
          {formik.touched.AMOUNT && formik.errors.AMOUNT ? (
            <div className="text-red-500 text-xs ml-3">
              {formik.errors.AMOUNT}
            </div>
          ) : null}
        </div>
        <div className="space-y-1">
          <label className="text-content font-medium mb-4 text-sm">Notes</label>
          <TextArea
            id="NOTES"
            size="large"
            placeholder="Additional notes"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.NOTES}
          />
          {formik.touched.NOTES && formik.errors.NOTES ? (
            <div className="text-red-500 text-xs ml-3">
              {formik.errors.NOTES}
            </div>
          ) : null}
        </div>
      </div>

      <div className="text-16 leading-24 border-t pt-4 space-y-2">
        <div className="flex justify-between">
          <div className="font-semibold text-content">Current Balance:</div>
          <div className="font-bold capitalize">€ {customer.BALANCE}</div>
        </div>
        <div className="flex justify-between">
          <div className="font-semibold text-content">Balance After:</div>
          <div className="text-[#00A91F] font-bold capitalize">
            € {balanceAfterTransaction}
          </div>
        </div>
      </div>
    </Modal>
  );
}
