"use client";

import { ArrowLeftCircleIcon } from "@/components/Icons";
import AdminProductEditView from "@/components/Others/AdminProductEditView";
import AdminProductMetricsEditView from "@/components/Others/AdminProductMetricsEditView";
import AdminProductPriceEditView from "@/components/Others/AdminProductPriceEditView";
import BasicMeta from "@/components/Others/BasicMeta";
import { IProduct } from "@/types/product";
import Axios from "@/utils/axios";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import { Button, message } from "antd";
import clsx from "clsx";
import { Spinner } from "flowbite-react";
import { Link } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export default function AdminProductEditPage() {
  const t = useTranslations("AdminProductEdit");
  const params = useSearchParams();
  const domain = params.get("domain");

  const [loading, setLoading] = useState<boolean>(true);
  const [productDetails, setProductDetails] = useState<IProduct | null>(null);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const res = await Axios.post("/api/admin/portfolio/get-product-details", {
        domain,
      });
      setProductDetails(res.data as IProduct);
    } catch (error: any) {
      return message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleProductUpdate = (product: IProduct) => {
    setProductDetails(product);
  };

  useEffect(() => {
    fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <BasicMeta title={t("metaTitle")} />
      {loading ? (
        <div className="h-[160px] w-full flex justify-center items-center bg-white border rounded-lg max-w-[1600px] mx-auto">
          <Spinner />
        </div>
      ) : (
        <div className="flex flex-col gap-8 max-w-[1600px] mx-auto">
          <div className="flex flex-col mb-4">
            <div className="flex gap-2 justify-between items-center pb-6 border-b border-gray-300 border-solid ">
              <div className="flex gap-12 items-center">
                <div className="flex flex-col whitespace-nowrap">
                  <div className="flex gap-2 items-center mt-1 text-2xl font-semibold leading-7 text-gray-900">
                    <div
                      className={clsx(
                        "shrink-0 self-stretch my-auto w-2 h-2 rounded-full",
                        {
                          "bg-green-500": productDetails?.AVAILABLE,
                          "bg-red-500": !productDetails?.AVAILABLE,
                        },
                      )}
                    ></div>
                    <div className="self-stretch">
                      {productDetails?.DOMAIN ?? ""}
                    </div>
                    <a
                      href={`https://${productDetails?.DOMAIN}`}
                      target="blank"
                      rel="noreferrer"
                    >
                      <ArrowTopRightOnSquareIcon className="w-5 stroke-[2px] mt-0.5 stroke-gray-900" />
                    </a>
                  </div>
                </div>
                <div>
                  <Link href="/admin/products">
                    <Button
                      icon={
                        <ArrowLeftCircleIcon className="w-4 h-4 stroke-gray-500" />
                      }
                    >
                      {t("back")}
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="flex flex-col justify-center items-center">
                <div className="text-xs font-medium leading-5 text-gray-500">
                  {t("fields.id")}: {productDetails?.ID}
                </div>
              </div>
            </div>
          </div>

          <AdminProductEditView
            product={productDetails as IProduct}
            domain={domain as string}
            onProductUpdate={handleProductUpdate}
          />

          <AdminProductPriceEditView
            product={productDetails as IProduct}
            domain={domain as string}
            onProductUpdate={handleProductUpdate}
          />

          <AdminProductMetricsEditView
            product={productDetails as IProduct}
            domain={domain as string}
            onProductUpdate={handleProductUpdate}
          />
        </div>
      )}
    </>
  );
}


