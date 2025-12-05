import { Table, type TableTheme } from "flowbite-react";
import styled from "styled-components";

// Remove Flowbite's default shadow overlay div that sits above the table and
// can block interactions.
const orderTableTheme: Partial<TableTheme> = {
  root: {
    base: "w-full text-left text-sm text-gray-500 dark:text-gray-400",
    shadow: "hidden", // Hide the shadow div completely
    wrapper: "relative",
  },
};

export const OrderTable = styled(Table).attrs({
  theme: orderTableTheme,
})`
  /* Hide Flowbite's shadow overlay div that blocks table interactions */
  /* The shadow div is the first child of the wrapper div */
  & > div > div:first-child {
    display: none !important;
  }
  /* Additional selector for the specific shadow classes */
  & > div > div[class*="absolute"][class*="-z-10"][class*="drop-shadow"] {
    display: none !important;
  }
`;

export const TableHead = styled.thead`
  position: sticky;
  top: 0px;
  /* border-top: 1px solid #e5e7eb; */
  /* border-bottom: 1px solid #e5e7eb; */

  &:after {
    content: "@";
    display: block;
    line-height: 15px;
    text-indent: -99999px;
    background-color: #fff;
  }
`;

export const HeadCell = styled.th`
  position: sticky;
  top: 0px;
  /* background: #fff; */
  padding: 9px 18px;
  font-size: 13px;
  letter-spacing: 0.08em;
  color: #344054;
  border-radius: 0px !important;
  font-family: "Montserrat";
  & > * {
    font-family: "Montserrat", sans-serif;
  }
  &:first-child {
    padding-left: 0.75rem !important;
  }
`;

export const TableBody = styled.tbody`
  padding: 15px;
  border-radius: 8px;

  &:last-child:after {
    content: "@";
    display: block;
    line-height: 15px;
    text-indent: -99999px;
    background-color: #fff;
  }

  & tr {
    & td:first-child {
      border-top-left-radius: 10px;
      border-bottom-left-radius: 10px;
    }
    & td:last-child {
      border-top-right-radius: 10px;
      border-bottom-right-radius: 10px;
    }
  }

  &.active {
    & tr:nth-child(1) {
      & td:first-child {
        border-top-left-radius: 10px;
        border-bottom-left-radius: 0px;
      }
      & td:last-child {
        border-top-right-radius: 10px;
        border-bottom-right-radius: 0px;
      }
    }

    & tr:nth-child(2) {
      & td:first-child {
        border-top-left-radius: 0px;
        border-bottom-left-radius: 10px;
      }
      & td:last-child {
        border-top-right-radius: 0px;
        border-bottom-right-radius: 10px;
      }
    }
  }

  &.active {
    background: #f0f4f8;
  }

  &.active .statuses button,
  &:hover .statuses button {
    /* background: #ecfdf3; */
  }

  &:hover .price {
    color: #6e32ff;
  }
  &:hover td {
    background: #f0f4f8;
  }
  &:hover .option-btn,
  &:hover .fav-btn {
    background: #fff;
  }

  &:hover .chevron-icon {
    background-color: #fff;
  }

  & .chevron-icon > svg {
    transition: all 0.2s;
    transform: rotate(0deg);
  }
  & .chevron-icon.active > svg {
    transform: rotate(180deg);
  }

  & .tooltip-arrow {
    background: linear-gradient(
      -45deg,
      rgba(26, 39, 66, 0.8) 0%,
      rgba(26, 39, 66, 0.8) 51%,
      transparent 49%,
      transparent 100%
    );
  }
`;

export const TableRow = styled.tr`
  padding: 15px;

  & .option-btn:hover {
    background: #4c4cc3;
  }
  & .icon-btn svg .path {
    stroke: #344054;
    fill: transparent;
  }
  & .icon-btn:hover svg .path {
    stroke: #fff;
    fill: transparent;
  }
  & td:first-child {
    padding-left: 0.75rem !important;
  }
  & td:last-child {
    padding-right: 0.75rem !important;
  }
  &:hover td:first-child {
    border-top-left-radius: 10px;
    border-bottom-left-radius: 10px;
  }
  &:hover td:last-child {
    border-top-right-radius: 10px;
    border-bottom-right-radius: 10px;
  }

  & .option-btn:hover {
    /* background: #4C4CC3; */
    & svg {
      color: #fff;
      fill: #fff;
    }
  }
`;

export const TableCell = styled.td`
  padding: 18px;
  font-size: 15px;
  font-weight: 500;
  color: #6b7280;
`;
