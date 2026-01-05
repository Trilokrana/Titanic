import { CartIcon } from "@/components/Icons";
import { useShared } from "@/context/SharedContext";
import { IRecommendedProduct, ISearchAiResult } from "@/types/search";
import { formatNumber } from "@/utils/functions";
import { HeartIcon } from "@heroicons/react/24/outline";
import { cn } from "@/utils/cn";
import Spinner from "@/components/Customized/Spinner";
import { useLocale, useTranslations } from "next-intl";
import { Inter } from "next/font/google";
import { Link } from "@/i18n/routing";
import React, { useEffect, useState } from "react";
import styled from "styled-components";
import Button from "../Customized/Button";

const inter = Inter({ subsets: ["latin"] });

const ProductsTable = styled.table`
  /* th {
    border-bottom: 1px solid rgba(var(--color-border-1));
  } */
  td {
    border-top: 1px solid rgba(var(--color-border-1));
  }
  tr:last-child {
    td {
      border-bottom: none !important;
    }
  }
`;

interface LinkFinderProductsTableAdminProps {
  products: IRecommendedProduct[];
  expandProducts: boolean;
  data: ISearchAiResult;
}

export default function LinkFinderProductsTableAdmin({
  products,
  data,
  expandProducts,
}: LinkFinderProductsTableAdminProps) {
  const [sorting, setSorting] = useState({ col: "", asc: false });

  const getProducts = () => {
    if (sorting.col?.length) {
      return [...products]?.sort((a, b) =>
        sorting.asc
          ? // @ts-ignore
            a[sorting.col] - b[sorting.col]
          : // @ts-ignore
            b[sorting.col] - a[sorting.col]
      );
    } else {
      return products ?? [];
    }
  };

  const handleSort = (col: string) => () => {
    if (sorting.col !== col) {
      setSorting({ col: col, asc: false });
    } else if (sorting.col === col && !sorting.asc) {
      setSorting({ col: col, asc: true });
    } else if (sorting.col === col && sorting.asc) {
      setSorting({ col: "", asc: false });
    }
  };

  return (
    <ProductsTable className="table-auto w-full text-[#CECFD2]">
      <colgroup>
        <col className="w-[370px]" />
        <col className="w-[100px]" />
        <col className="w-[90px]" />
        <col className="w-[80px]" />
        <col className="w-[70px]" />
        <col className="w-[60px]" />
        <col className="w-[75px]" />
        <col className="w-[100px]" />
      </colgroup>
      <thead>
        <tr className="text-12 font-medium text-[#94969C]">
          <th className="text-left py-[12px] px-[24px] pl-[32px]">Publisher</th>
          <th className="text-left py-[12px]"></th>
          <th
            className="text-right py-[12px] px-[24px] hover:bg-[#4754670a] hover:bg-opacity-80 transition-all cursor-pointer"
            onClick={handleSort("TRAFFIC")}
          >
            Traffic
          </th>
          <th
            className="text-right py-[12px] px-[24px] hover:bg-[#4754670a] hover:bg-opacity-80 transition-all cursor-pointer"
            onClick={handleSort("DR")}
          >
            DR
          </th>
          <th
            className="text-right py-[12px] px-[24px] hover:bg-[#4754670a] hover:bg-opacity-80 transition-all cursor-pointer"
            onClick={handleSort("DR")}
          >
            R/L
          </th>
          <th className="text-right py-[12px] px-[24px]">X</th>
          <th
            className="text-right py-[12px] px-[24px] hover:bg-[#4754670a] hover:bg-opacity-80 transition-all cursor-pointer"
            onClick={handleSort("POINTS")}
          >
            Score
          </th>
          <th
            className="text-right py-[12px] px-[24px] font-bold text-[#CECFD2] hover:bg-[#4754670a] hover:bg-opacity-80 transition-all cursor-pointer"
            onClick={handleSort("PRICE")}
          >
            Preis
          </th>
        </tr>
      </thead>
      <tbody>
        {products?.length ? (
          getProducts()
            .slice(0, expandProducts ? undefined : 10)
            .map((p, i) => <ProductRow key={i} data={data} p={p} />)
        ) : (
          <tr>
            <td colSpan={8}>
              <div className="h-[200px] flex items-center justify-center">
                <div className="max-w-[500px] text-center text-[#94969C] text-14 leading-24">
                  Leider konnten wir für diese Suchanfrage keine passenden
                  Backlinks finden. Ändere am besten das Keyword oder wende dich
                  an unseren Support.
                </div>
              </div>
            </td>
          </tr>
        )}
      </tbody>
    </ProductsTable>
  );
}

const ProductRow = ({
  p,
  data,
}: {
  p: IRecommendedProduct;
  data: ISearchAiResult;
}) => {
  const t = useTranslations("global");
  const lang = useLocale();
  const { customer, setCustomer } = useShared();
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <tr
        className="cursor-pointer transition-all hover:bg-[#4754670a]"
        onClick={() => {
          setExpanded(!expanded);
        }}
      >
        <td className="text-14 font-bold py-[16px] px-[24px] pl-[32px]">
          <div className="text-14 leading-20 font-bold text-content">
            <Link
              target="_blank"
              href={"https://" + p.DOMAIN}
              className="hover:opacity-80"
            >
              {p.DOMAIN}
            </Link>
          </div>
          <div className="text-12 leading-20 font-normal text-content text-opacity-50">
            {/* Automobil, Immobilien, Business {"&"} Finanzen */}
            {p.NEW_CATEGORIES}
          </div>
        </td>
        <td className="text-14 text-right py-[25px]">
          {/* <svg
            width="94"
            height="22"
            viewBox="0 0 94 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0.5 11C0.5 5.20101 5.20101 0.5 11 0.5H83C88.799 0.5 93.5 5.20101 93.5 11C93.5 16.799 88.799 21.5 83 21.5H11C5.20101 21.5 0.5 16.799 0.5 11Z"
              fill="#00D722"
              fill-opacity="0.2"
            />
            <path
              d="M0.5 11C0.5 5.20101 5.20101 0.5 11 0.5H83C88.799 0.5 93.5 5.20101 93.5 11C93.5 16.799 88.799 21.5 83 21.5H11C5.20101 21.5 0.5 16.799 0.5 11Z"
              stroke="#00D722"
            />
            <path
              d="M9.05389 15V7.72727H10.1512V10.8878H13.7769V7.72727H14.8778V15H13.7769V11.8288H10.1512V15H9.05389ZM18.6881 15.1101C18.1768 15.1101 17.7305 14.9929 17.3493 14.7585C16.9682 14.5241 16.6723 14.1963 16.4616 13.7749C16.2509 13.3535 16.1455 12.861 16.1455 12.2976C16.1455 11.7318 16.2509 11.237 16.4616 10.8132C16.6723 10.3894 16.9682 10.0604 17.3493 9.82599C17.7305 9.59162 18.1768 9.47443 18.6881 9.47443C19.1995 9.47443 19.6457 9.59162 20.0269 9.82599C20.4081 10.0604 20.704 10.3894 20.9147 10.8132C21.1254 11.237 21.2307 11.7318 21.2307 12.2976C21.2307 12.861 21.1254 13.3535 20.9147 13.7749C20.704 14.1963 20.4081 14.5241 20.0269 14.7585C19.6457 14.9929 19.1995 15.1101 18.6881 15.1101ZM18.6917 14.2188C19.0231 14.2188 19.2977 14.1312 19.5155 13.956C19.7333 13.7808 19.8943 13.5476 19.9985 13.2564C20.105 12.9652 20.1583 12.6444 20.1583 12.294C20.1583 11.946 20.105 11.6264 19.9985 11.3352C19.8943 11.0417 19.7333 10.8061 19.5155 10.6286C19.2977 10.451 19.0231 10.3622 18.6917 10.3622C18.3579 10.3622 18.0809 10.451 17.8607 10.6286C17.6429 10.8061 17.4807 11.0417 17.3742 11.3352C17.27 11.6264 17.218 11.946 17.218 12.294C17.218 12.6444 17.27 12.9652 17.3742 13.2564C17.4807 13.5476 17.6429 13.7808 17.8607 13.956C18.0809 14.1312 18.3579 14.2188 18.6917 14.2188ZM17.6441 8.68963C17.4784 8.68963 17.3328 8.62808 17.2073 8.50497C17.0818 8.3795 17.0191 8.23509 17.0191 8.07173C17.0191 7.89418 17.0818 7.74621 17.2073 7.62784C17.3328 7.50947 17.4784 7.45028 17.6441 7.45028C17.8216 7.45028 17.9696 7.50947 18.088 7.62784C18.2087 7.74621 18.2691 7.89418 18.2691 8.07173C18.2691 8.23509 18.2087 8.3795 18.088 8.50497C17.9696 8.62808 17.8216 8.68963 17.6441 8.68963ZM19.7322 8.68963C19.5664 8.68963 19.4208 8.62808 19.2954 8.50497C19.1699 8.3795 19.1072 8.23509 19.1072 8.07173C19.1072 7.89418 19.1699 7.74621 19.2954 7.62784C19.4208 7.50947 19.5664 7.45028 19.7322 7.45028C19.9097 7.45028 20.0577 7.50947 20.176 7.62784C20.2968 7.74621 20.3572 7.89418 20.3572 8.07173C20.3572 8.23509 20.2968 8.3795 20.176 8.50497C20.0577 8.62808 19.9097 8.68963 19.7322 8.68963ZM24.7135 15.1101C24.1856 15.1101 23.731 14.9905 23.3499 14.7514C22.9711 14.5099 22.6799 14.1773 22.4763 13.7536C22.2727 13.3298 22.1709 12.8445 22.1709 12.2976C22.1709 11.7436 22.2751 11.2547 22.4834 10.831C22.6917 10.4048 22.9853 10.0722 23.3641 9.8331C23.7429 9.59399 24.1891 9.47443 24.7029 9.47443C25.1172 9.47443 25.4865 9.55137 25.8108 9.70526C26.1352 9.85677 26.3968 10.0698 26.5956 10.3445C26.7968 10.6191 26.9164 10.9399 26.9543 11.3068H25.9209C25.8641 11.0511 25.7339 10.831 25.5303 10.6463C25.329 10.4616 25.0592 10.3693 24.7206 10.3693C24.4247 10.3693 24.1655 10.4474 23.9429 10.6037C23.7227 10.7576 23.5511 10.9777 23.428 11.2642C23.3049 11.5483 23.2433 11.8845 23.2433 12.2727C23.2433 12.6705 23.3037 13.0137 23.4244 13.3026C23.5452 13.5914 23.7156 13.8151 23.9358 13.9737C24.1584 14.1323 24.42 14.2116 24.7206 14.2116C24.9218 14.2116 25.1041 14.175 25.2675 14.1016C25.4332 14.0258 25.5717 13.9181 25.683 13.7784C25.7966 13.6387 25.8759 13.4706 25.9209 13.2741H26.9543C26.9164 13.6269 26.8016 13.9418 26.6098 14.2188C26.4181 14.4957 26.1612 14.7135 25.8392 14.8722C25.5196 15.0308 25.1444 15.1101 24.7135 15.1101ZM29.1515 11.7614V15H28.0898V7.72727H29.1373V10.4332H29.2048C29.3327 10.1397 29.528 9.90649 29.7907 9.73366C30.0535 9.56084 30.3968 9.47443 30.8206 9.47443C31.1946 9.47443 31.5213 9.55137 31.8007 9.70526C32.0824 9.85914 32.3002 10.0888 32.4541 10.3942C32.6104 10.6972 32.6885 11.076 32.6885 11.5305V15H31.6267V11.6584C31.6267 11.2583 31.5237 10.9482 31.3177 10.728C31.1118 10.5054 30.8253 10.3942 30.4584 10.3942C30.2074 10.3942 29.9825 10.4474 29.7836 10.554C29.5872 10.6605 29.4321 10.8168 29.3184 11.0227C29.2072 11.2263 29.1515 11.4725 29.1515 11.7614ZM38.1927 10.8771L37.2304 11.0476C37.1901 10.9245 37.1262 10.8073 37.0386 10.696C36.9534 10.5848 36.8374 10.4936 36.6906 10.4226C36.5438 10.3516 36.3604 10.3161 36.1402 10.3161C35.8395 10.3161 35.5886 10.3835 35.3873 10.5185C35.1861 10.651 35.0855 10.8227 35.0855 11.0334C35.0855 11.2157 35.153 11.3625 35.2879 11.4737C35.4229 11.585 35.6407 11.6761 35.9413 11.7472L36.8078 11.946C37.3097 12.062 37.6837 12.2408 37.93 12.4822C38.1762 12.7237 38.2993 13.0374 38.2993 13.4233C38.2993 13.75 38.2046 14.0412 38.0152 14.2969C37.8282 14.5502 37.5666 14.7491 37.2304 14.8935C36.8966 15.0379 36.5095 15.1101 36.0692 15.1101C35.4584 15.1101 34.96 14.9799 34.5741 14.7195C34.1882 14.4567 33.9515 14.0838 33.8639 13.6009L34.8902 13.4446C34.9541 13.7121 35.0855 13.9145 35.2844 14.0518C35.4832 14.1868 35.7425 14.2543 36.0621 14.2543C36.4101 14.2543 36.6882 14.1821 36.8966 14.0376C37.1049 13.8909 37.2091 13.7121 37.2091 13.5014C37.2091 13.331 37.1452 13.1877 37.0173 13.0717C36.8918 12.9557 36.6989 12.8681 36.4385 12.8089L35.5152 12.6065C35.0062 12.4905 34.6298 12.3059 34.3859 12.0526C34.1444 11.7992 34.0237 11.4785 34.0237 11.0902C34.0237 10.7682 34.1137 10.4865 34.2936 10.245C34.4735 10.0036 34.7221 9.81534 35.0393 9.6804C35.3566 9.54309 35.72 9.47443 36.1295 9.47443C36.719 9.47443 37.183 9.60227 37.5216 9.85795C37.8601 10.1113 38.0838 10.451 38.1927 10.8771ZM42.0129 9.54545V10.3977H39.0335V9.54545H42.0129ZM39.8325 8.23864H40.8943V13.3984C40.8943 13.6044 40.925 13.7595 40.9866 13.8636C41.0481 13.9654 41.1275 14.0353 41.2245 14.0732C41.324 14.1087 41.4317 14.1264 41.5477 14.1264C41.6329 14.1264 41.7075 14.1205 41.7714 14.1087C41.8353 14.0968 41.885 14.0874 41.9205 14.0803L42.1123 14.9574C42.0508 14.9811 41.9632 15.0047 41.8495 15.0284C41.7359 15.0545 41.5938 15.0687 41.4234 15.071C41.144 15.0758 40.8836 15.026 40.6421 14.9219C40.4007 14.8177 40.2053 14.6567 40.0562 14.4389C39.907 14.2211 39.8325 13.9477 39.8325 13.6186V8.23864ZM45.4797 15.1101C44.9423 15.1101 44.4794 14.9953 44.0912 14.7656C43.7053 14.5336 43.407 14.2081 43.1963 13.7891C42.988 13.3677 42.8838 12.8741 42.8838 12.3082C42.8838 11.7495 42.988 11.2571 43.1963 10.831C43.407 10.4048 43.7006 10.0722 44.077 9.8331C44.4558 9.59399 44.8985 9.47443 45.4051 9.47443C45.7129 9.47443 46.0112 9.52533 46.3 9.62713C46.5888 9.72893 46.848 9.88873 47.0777 10.1065C47.3073 10.3243 47.4884 10.6072 47.621 10.9553C47.7536 11.3009 47.8199 11.7211 47.8199 12.2159V12.5923H43.4839V11.7969H46.7794C46.7794 11.5175 46.7226 11.2701 46.6089 11.0547C46.4953 10.8369 46.3355 10.6652 46.1295 10.5398C45.9259 10.4143 45.6868 10.3516 45.4122 10.3516C45.1139 10.3516 44.8535 10.425 44.6309 10.5717C44.4108 10.7161 44.2403 10.9055 44.1196 11.1399C44.0012 11.3719 43.942 11.6241 43.942 11.8963V12.5178C43.942 12.8823 44.0059 13.1925 44.1338 13.4482C44.264 13.7038 44.4451 13.8991 44.6771 14.0341C44.9091 14.1667 45.1802 14.233 45.4903 14.233C45.6916 14.233 45.875 14.2045 46.0407 14.1477C46.2065 14.0885 46.3497 14.0009 46.4704 13.8849C46.5912 13.7689 46.6835 13.6257 46.7474 13.4553L47.7524 13.6364C47.6719 13.9323 47.5275 14.1915 47.3192 14.4141C47.1132 14.6342 46.854 14.8059 46.5415 14.929C46.2313 15.0497 45.8774 15.1101 45.4797 15.1101ZM48.998 15V9.54545H50.0242V10.4119H50.0811C50.1805 10.1184 50.3557 9.88755 50.6066 9.71946C50.8599 9.54901 51.1464 9.46378 51.466 9.46378C51.5323 9.46378 51.6104 9.46615 51.7004 9.47088C51.7927 9.47562 51.8649 9.48153 51.917 9.48864V10.5043C51.8744 10.4924 51.7986 10.4794 51.6897 10.4652C51.5808 10.4486 51.4719 10.4403 51.363 10.4403C51.1121 10.4403 50.8883 10.4936 50.6919 10.6001C50.4977 10.7043 50.3438 10.8499 50.2302 11.0369C50.1166 11.2216 50.0597 11.4323 50.0597 11.669V15H48.998ZM55.2089 8.67188V7.72727H60.8374V8.67188H58.5683V15H57.4745V8.67188H55.2089ZM61.4296 15V9.54545H62.4559V10.4119H62.5127C62.6121 10.1184 62.7873 9.88755 63.0383 9.71946C63.2916 9.54901 63.578 9.46378 63.8976 9.46378C63.9639 9.46378 64.0421 9.46615 64.132 9.47088C64.2243 9.47562 64.2965 9.48153 64.3486 9.48864V10.5043C64.306 10.4924 64.2303 10.4794 64.1214 10.4652C64.0125 10.4486 63.9036 10.4403 63.7947 10.4403C63.5437 10.4403 63.32 10.4936 63.1235 10.6001C62.9294 10.7043 62.7755 10.8499 62.6618 11.0369C62.5482 11.2216 62.4914 11.4323 62.4914 11.669V15H61.4296ZM66.806 15.1207C66.4604 15.1207 66.1479 15.0568 65.8685 14.929C65.5892 14.7988 65.3678 14.6106 65.2045 14.3643C65.0435 14.1181 64.963 13.8163 64.963 13.4588C64.963 13.151 65.0222 12.8977 65.1405 12.6989C65.2589 12.5 65.4187 12.3426 65.6199 12.2266C65.8212 12.1106 66.0461 12.023 66.2947 11.9638C66.5432 11.9046 66.7965 11.8596 67.0546 11.8288C67.3813 11.791 67.6465 11.7602 67.8501 11.7365C68.0537 11.7105 68.2016 11.669 68.2939 11.6122C68.3863 11.5554 68.4324 11.4631 68.4324 11.3352V11.3104C68.4324 11.0002 68.3448 10.7599 68.1697 10.5895C67.9968 10.419 67.7388 10.3338 67.3955 10.3338C67.038 10.3338 66.7563 10.4131 66.5503 10.5717C66.3467 10.728 66.2059 10.902 66.1278 11.0938L65.1299 10.8665C65.2483 10.535 65.4211 10.2675 65.6483 10.0639C65.878 9.85795 66.142 9.70881 66.4403 9.61648C66.7385 9.52178 67.0522 9.47443 67.3813 9.47443C67.5991 9.47443 67.8299 9.50047 68.0738 9.55256C68.32 9.60227 68.5496 9.6946 68.7627 9.82955C68.9781 9.96449 69.1545 10.1574 69.2918 10.4084C69.4291 10.657 69.4978 10.9801 69.4978 11.3778V15H68.4608V14.2543H68.4182C68.3496 14.3916 68.2466 14.5265 68.1093 14.6591C67.972 14.7917 67.7956 14.9018 67.5802 14.9893C67.3647 15.0769 67.1067 15.1207 66.806 15.1207ZM67.0368 14.2685C67.3304 14.2685 67.5814 14.2105 67.7897 14.0945C68.0004 13.9785 68.1602 13.8269 68.2691 13.6399C68.3804 13.4505 68.436 13.2481 68.436 13.0327V12.3295C68.3981 12.3674 68.3247 12.4029 68.2158 12.4361C68.1093 12.4669 67.9874 12.4941 67.8501 12.5178C67.7127 12.5391 67.579 12.5592 67.4488 12.5781C67.3186 12.5947 67.2097 12.6089 67.1221 12.6207C66.9161 12.6468 66.7279 12.6906 66.5574 12.7521C66.3894 12.8137 66.2544 12.9025 66.1526 13.0185C66.0532 13.1321 66.0035 13.2836 66.0035 13.473C66.0035 13.7358 66.1005 13.9347 66.2947 14.0696C66.4888 14.2022 66.7362 14.2685 67.0368 14.2685ZM73.5079 9.54545V10.3977H70.4255V9.54545H73.5079ZM71.2707 15V8.91335C71.2707 8.57244 71.3453 8.28954 71.4944 8.06463C71.6436 7.83736 71.8412 7.66809 72.0874 7.55682C72.3337 7.44318 72.6012 7.38636 72.89 7.38636C73.1031 7.38636 73.2854 7.40412 73.4369 7.43963C73.5884 7.47277 73.7008 7.50355 73.7742 7.53196L73.5257 8.39134C73.4759 8.37713 73.412 8.36056 73.3339 8.34162C73.2558 8.32031 73.1611 8.30966 73.0498 8.30966C72.7918 8.30966 72.6071 8.37358 72.4958 8.50142C72.3869 8.62926 72.3325 8.81392 72.3325 9.0554V15H71.2707ZM77.1993 9.54545V10.3977H74.1169V9.54545H77.1993ZM74.9621 15V8.91335C74.9621 8.57244 75.0367 8.28954 75.1858 8.06463C75.335 7.83736 75.5326 7.66809 75.7789 7.55682C76.0251 7.44318 76.2926 7.38636 76.5814 7.38636C76.7945 7.38636 76.9768 7.40412 77.1283 7.43963C77.2798 7.47277 77.3923 7.50355 77.4656 7.53196L77.2171 8.39134C77.1673 8.37713 77.1034 8.36056 77.0253 8.34162C76.9472 8.32031 76.8525 8.30966 76.7412 8.30966C76.4832 8.30966 76.2985 8.37358 76.1872 8.50142C76.0783 8.62926 76.0239 8.81392 76.0239 9.0554V15H74.9621ZM78.2948 15V9.54545H79.3566V15H78.2948ZM78.8311 8.70384C78.6464 8.70384 78.4878 8.64228 78.3552 8.51918C78.225 8.3937 78.1599 8.24455 78.1599 8.07173C78.1599 7.89654 78.225 7.7474 78.3552 7.62429C78.4878 7.49882 78.6464 7.43608 78.8311 7.43608C79.0157 7.43608 79.1731 7.49882 79.3034 7.62429C79.4359 7.7474 79.5022 7.89654 79.5022 8.07173C79.5022 8.24455 79.4359 8.3937 79.3034 8.51918C79.1731 8.64228 79.0157 8.70384 78.8311 8.70384ZM83.0827 15.1101C82.5547 15.1101 82.1002 14.9905 81.719 14.7514C81.3402 14.5099 81.049 14.1773 80.8454 13.7536C80.6418 13.3298 80.54 12.8445 80.54 12.2976C80.54 11.7436 80.6442 11.2547 80.8525 10.831C81.0609 10.4048 81.3544 10.0722 81.7332 9.8331C82.112 9.59399 82.5583 9.47443 83.072 9.47443C83.4863 9.47443 83.8556 9.55137 84.18 9.70526C84.5043 9.85677 84.7659 10.0698 84.9648 10.3445C85.166 10.6191 85.2855 10.9399 85.3234 11.3068H84.29C84.2332 11.0511 84.103 10.831 83.8994 10.6463C83.6982 10.4616 83.4283 10.3693 83.0898 10.3693C82.7938 10.3693 82.5346 10.4474 82.3121 10.6037C82.0919 10.7576 81.9202 10.9777 81.7971 11.2642C81.674 11.5483 81.6125 11.8845 81.6125 12.2727C81.6125 12.6705 81.6729 13.0137 81.7936 13.3026C81.9143 13.5914 82.0848 13.8151 82.305 13.9737C82.5275 14.1323 82.7891 14.2116 83.0898 14.2116C83.291 14.2116 83.4733 14.175 83.6366 14.1016C83.8023 14.0258 83.9408 13.9181 84.0521 13.7784C84.1657 13.6387 84.2451 13.4706 84.29 13.2741H85.3234C85.2855 13.6269 85.1707 13.9418 84.979 14.2188C84.7872 14.4957 84.5303 14.7135 84.2084 14.8722C83.8888 15.0308 83.5135 15.1101 83.0827 15.1101Z"
              fill="#5BE370"
            />
          </svg> */}
        </td>
        <td className="text-14 text-right py-[25px] px-[24px] text-content">
          {formatNumber(p.TRAFFIC, lang)}
        </td>
        <td className="text-14 text-right py-[25px] px-[24px] text-content">
          {p.DR}
        </td>
        <td className="text-14 text-right py-[25px] px-[24px] text-content">
          {formatNumber(p.RL_RATIO, lang, true, true)}
        </td>
        <td className="text-14 text-right py-[25px] px-[24px] text-content">
          {p.COMPETITORS_MATCHED?.length}
        </td>
        <td className="text-14 text-[#00D722] font-semibold text-right py-[25px] px-[24px]">
          {Math.round(p.POINTS)}%
        </td>
        <td className="text-14 text-right py-[25px] px-[24px] font-bold text-[#CECFD2]">
          <span className="whitespace-nowrap">
            {formatNumber(Math.round(p.PRICE), lang)} €
          </span>
        </td>
      </tr>
      <tr className={cn({ hidden: !expanded })}>
        <td colSpan={8}>
          <div className="w-full grid grid-cols-3 pb-[10px]">
            <div className="px-[32px] py-[24px]">
              <div className="text-14 text-content font-semibold">Metriken</div>

              <div className="mt-[18px] text-14 leading-[36px] text-[#8A8D95]">
                <div className="flex items-center justify-between">
                  <span>Verweisende Domains:</span>
                  <span>{formatNumber(p.RD, lang)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Verlinkte Domains:</span>
                  <span>{formatNumber(p.LD, lang)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Sichtbarkeitsindex:</span>
                  <span>{formatNumber(p.SI, lang)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Domain Authorty:</span>
                  <span>{formatNumber(p.DA, lang)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>R/L Ratio:</span>
                  <span>{formatNumber(p.RL_RATIO, lang)}</span>
                </div>
              </div>
            </div>

            <div className="px-[32px] py-[24px] border-x border-[#1F242F] flex flex-col gap-[24px]">
              <div>
                <div className="text-14 text-content font-semibold">
                  Kategorien
                </div>

                <div className="mt-[18px]">
                  <div className="flex flex-wrap gap-[8px]">
                    {p?.NEW_CATEGORIES?.split(", ").map((c, i) => (
                      <div
                        key={i}
                        className={cn(
                          "h-[22px] px-[8px] rounded-full border border-[#94969C] text-10 font-semibold text-[#94969C] flex items-center justify-center",
                          inter.className
                        )}
                      >
                        {t(c)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-14 text-content font-semibold">Tags</div>

                <div className="mt-[18px]">
                  <div className="flex flex-wrap gap-x-[8px]">
                    {p?.NEW_TAGS?.split(", ").map((tag, i) => (
                      <div key={i} className={"text-14 leading-24 text-[#94969C]"}>
                        #{t(tag?.toLowerCase())}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className={cn({ hidden: !p.COMPETITORS_MATCHED?.length })}>
                <div className="text-14 text-content font-semibold">
                  Konkurrenzanalyse
                </div>

                <div className="mt-[18px]">
                  <div className="text-14 text-[#8A8D95] font-semibold">
                    {p.COMPETITORS_MATCHED?.length} Konkurrenten haben diesen
                    Link bereits:
                  </div>
                  <div className="text-[#156EF6]">
                    {p.COMPETITORS_MATCHED.map((tc, i, arr) => (
                      <React.Fragment key={i}>
                        <Link
                          target="blank"
                          href={"https://" + tc}
                          className={"inline text-14 leading-24"}
                        >
                          {tc}
                        </Link>
                        {i + 1 < arr?.length && ", "}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-[32px] py-[24px]">
              <div className="text-14 text-content font-semibold">
                Buchungsdetails
              </div>

              <div className="mt-[18px] text-14 leading-[36px] text-[#8A8D95]">
                <div className="flex items-center justify-between">
                  <span>Bearbeitungszeit:</span>
                  <span>ca. {p.AVERAGE_DELIVERY_DAYS} Tage</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Verlinkung:</span>
                  <span>dofollow</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Zeitraum:</span>
                  <span>dauerhaft</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Garantie:</span>
                  <span>1 Jahr</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Texterstellung:</span>
                  <span>inklusive</span>
                </div>
                {!!p.LANGUAGE && (
                  <div className="flex items-center justify-between">
                    <span>Sprache:</span>
                    <span>{t(p.LANGUAGE)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </td>
      </tr>
    </>
  );
};

const Actions = ({
  isInCart,
  isFav,
  onAdd,
  onRemove,
  onFav,
}: {
  isInCart: boolean;
  isFav: boolean;
  onAdd: () => void;
  onRemove: () => void;
  onFav: (callback: () => void) => void;
}) => {
  const [adding, setAdding] = useState(false);
  const [favAdding, seFavAdding] = useState(false);

  useEffect(() => {
    if (adding && isInCart) {
      setAdding(false);
    }
  }, [adding, isInCart]);

  return (
    <div
      className="flex items-center gap-[4px]"
      onClick={(e) => e.preventDefault()}
    >
      <Button
        shape="circle"
        type="text"
        className="!border-0 !shadow-none h-[40px] !w-[40px] dark:hover:bg-[#4754670a] hover:bg-opacity-80"
        onClick={(e) => {
          e.preventDefault();
          seFavAdding(true);
          onFav(() => seFavAdding(false));
        }}
        icon={
          favAdding ? (
            <Spinner className="h-[18px] w-[18px]" />
          ) : isFav ? (
            <HeartIcon className="fade-in h-[22px] w-[22px] stroke-[#ED52CB]" />
          ) : (
            <HeartIcon className="h-[22px] w-[22px] stroke-[#94969C]" />
          )
        }
      />
      {adding ? (
        <div className="w-[40px] flex items-center justify-center">
          <Spinner className="h-[18px] w-[18px]" />
        </div>
      ) : isInCart ? (
        <Button
          shape="circle"
          type="text"
          className="fade-in !border-0 !shadow-none h-[40px] !w-[40px]"
          icon={
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 25"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M0.75 12.9108C0.75 6.69756 5.7868 1.66077 12 1.66077C18.2132 1.66077 23.25 6.69756 23.25 12.9108C23.25 19.124 18.2132 24.1608 12 24.1608C5.7868 24.1608 0.75 19.124 0.75 12.9108Z"
                stroke="#00D722"
                strokeWidth="1.5"
              />
              <path
                d="M16.2206 9.61014L10.5329 16.0422L7.60925 13.4569"
                stroke="#00D722"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
          onClick={(e) => {
            e.preventDefault();
            onRemove();
            setAdding(true);

            setTimeout(() => {
              if (adding) {
                setAdding(false);
              }
            }, 5000);
          }}
        />
      ) : (
        <Button
          shape="circle"
          type="text"
          className="!border-0 !shadow-none h-[40px] !w-[40px] dark:hover:bg-[#4754670a] hover:bg-opacity-80"
          icon={
            <CartIcon className="fade-in h-[20px] w-[20px] stroke-[#94969C]" />
          }
          onClick={(e) => {
            e.preventDefault();
            onAdd();
            setAdding(true);

            setTimeout(() => {
              if (adding) {
                setAdding(false);
              }
            }, 5000);
          }}
        />
      )}
    </div>
  );
};
