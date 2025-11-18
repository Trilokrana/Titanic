import {useTranslations} from "next-intl";

const ColumnTooltip = ({
  title,
  content,
}: {
  title: string;
  content: string;
}) => {
  const { t } = useTranslation("global");

  return (
    <div className="w-[300px] text-12 leading-18 normal-case">
      <div className="font-bold">{t(title)}</div>
      <div className="font-normal mt-0.5">{t(content)}</div>
    </div>
  );
};

export const ProductsTableColumns = [
  {
    name: "DOMAIN",
    key: "DOMAIN",
    width: "60%",
  },
  {
    name: "",
    key: "Language",
    width: "2.5%",
  },
  {
    name: "",
    key: "Rating",
    width: "2.5%",
  },
  {
    name: "DR",
    key: "DR",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Domain Rating(DR)" content="DR Description" />
    ),
  },
  {
    name: "DA",
    key: "DA",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Domain Authority (DA)" content="DA Description" />
    ),
  },

  {
    name: "SI",
    key: "SI",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Visibility index" content="SI Description" />
    ),
  },
  {
    name: "RD",
    key: "RD",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Referring Domain (RD)" content="RD Description" />
    ),
  },
  {
    name: "TRAFFIC",
    key: "TRAFFIC",
    allow_sort: true,
    width: "10%",
    tooltip: <ColumnTooltip title="Traffic" content="TRAFFIC Description" />,
  },
  {
    name: "PRICE",
    key: "PRICE",
    allow_sort: true,
    width: "10%",
  },
  {
    name: "action",
    key: null,
    width: "200px",
  },
];

export const AdminProductsTableColumns = [
  {
    name: "DOMAIN",
    key: "DOMAIN",
    width: "60%",
    allow_sort: true,
  },
  {
    name: "",
    key: "Language",
    width: "2.5%",
  },
  {
    name: "",
    key: "Rating",
    width: "2.5%",
  },
  {
    name: "DR",
    key: "DR",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Domain Rating(DR)" content="DR Description" />
    ),
  },
  {
    name: "DA",
    key: "DA",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Domain Authority (DA)" content="DA Description" />
    ),
  },

  {
    name: "SI",
    key: "SI",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Visibility index" content="SI Description" />
    ),
  },
  {
    name: "RD",
    key: "RD",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Referring Domain (RD)" content="RD Description" />
    ),
  },
  {
    name: "TRAFFIC",
    key: "TRAFFIC",
    allow_sort: true,
    width: "10%",
    tooltip: <ColumnTooltip title="Traffic" content="TRAFFIC Description" />,
  },
  {
    name: "COMPETITORS",
    key: "COMPETITORS",
    width: "10%",
    tooltip: (
      <ColumnTooltip
        title="Competitors"
        content="Competitors prices. Please hover to see."
      />
    ),
  },
  {
    name: "PRICE",
    key: "PRICE",
    allow_sort: true,
    width: "10%",
  },
  {
    name: "EXPLICIT PRICE",
    key: "EXPLICIT_PRICE",
    allow_sort: true,
    width: "10%",
  },
  {
    name: "EK",
    key: "EK",
    width: "10%",
  },
  {
    name: "MARGIN (€)",
    key: "MARGIN",
    width: "15%",
  },
  {
    name: "MARGIN (%)",
    key: "MARGIN",
    width: "15%",
  },
  {
    name: "ADDED ON",
    key: "CREATED_AT",
    width: "15%",
  },
  {
    name: "PUBLISHER",
    key: "PUBLISHER",
    width: "10%",
  },
  {
    name: "LAST EDIT DATE",
    key: "LAST_EDIT_DATE",
    width: "10%",
  },
  {
    name: "LAST EDIT COLUMN",
    key: "LAST_EDIT_COLUMN",
    width: "10%",
  },
  {
    name: "PREVIOUS VALUE",
    key: "PREVIOUS_VALUE",
    width: "10%",
  },
  {
    name: "NEW VALUE",
    key: "NEW_VALUE",
    width: "10%",
  },
  {
    name: "BATCH UPLOAD",
    key: "BATCH_UPLOAD",
    width: "10%",
  },
  {
    name: "TOTAL ORDERS",
    key: "TOTAL_ORDERS",
    width: "10%",
  },
  {
    name: "SALE (%)",
    key: "SALE",
    width: "10%",
  },
  {
    name: "EXPLICIT SALE (%)",
    key: "EXPLICIT_SALE",
    width: "10%",
  },
  {
    name: "action",
    key: null,
    width: "200px",
  },
];

export const BatchProductsTableColumns = [
  {
    name: "DOMAIN",
    width: "100%",
  },
  {
    name: "Complete Data",
    center: true,
  },
  {
    name: "Cost / Guarantee",
    center: true,
  },

  {
    name: "Discounts",
  },
  {
    name: "Labelling",
  },
  {
    name: "Linktype",
  },
  {
    name: "Notes",
  },
  {
    name: "Publisher Email",
  },
  {
    name: "Contact Fname",
  },
  {
    name: "Contact Lname",
  },
  {
    name: "Company",
  },
  {
    name: "Language",
  },
  {
    name: "Delivery Days",
    center: true,
  },
  {
    name: "Explicit Content (e.c.)",
  },
  {
    name: "Explicit Subjects",
  },
  {
    name: "E.c. Surcharge",
  },
  {
    name: "Owner",
    center: true,
  },

  {
    name: "",
    center: true,
  },
];

export const BatchPricingProductsTableColumns = [
  {
    name: "DOMAIN",
    width: "100%",
  },
  {
    name: (
      <span className="whitespace-nowrap">
        Existing
        <br />
        Cost / Guarantee
      </span>
    ),
    center: true,
  },
  {
    name: (
      <span className="whitespace-nowrap">
        New
        <br />
        Cost / Guarantee
      </span>
    ),
    center: true,
  },

  {
    name: (
      <span className="whitespace-nowrap">
        Existing
        <br />
        Selling Price / Margin
      </span>
    ),
    center: true,
  },

  {
    name: (
      <span className="whitespace-nowrap">
        New
        <br />
        Selling Price / Margin
      </span>
    ),
    center: true,
  },
  {
    name: (
      <span className="whitespace-nowrap">
        Diff in
        <br />
        Selling Price / Margin
      </span>
    ),
    center: true,
  },
  {
    name: "Competitors Price",
    center: true,
  },
  {
    name: "Sales Count",
    center: true,
  },
  {
    name: "Owner",
    center: true,
  },
  {
    name: "Explicit Content (e.c.)",
  },
  {
    name: "E.c. Subjects",
  },
  {
    name: "E.c. Surcharge",
  },
  {
    name: "Traffic",
    right: true,
  },
  {
    name: "DA",
    right: true,
  },
  {
    name: "DR",
    right: true,
  },
  {
    name: "SI",
    right: true,
  },
  {
    name: "",
    center: true,
  },
];

export const BatchExplicitProductsTableColumns = [
  {
    name: "DOMAIN",
    width: "100%",
  },
  {
    name: (
      <span className="whitespace-nowrap">
        Existing Special
        <br />
        Cost / Guarantee
      </span>
    ),
    center: true,
  },
  {
    name: (
      <span className="whitespace-nowrap">
        New Special
        <br />
        Cost / Guarantee
      </span>
    ),
    center: true,
  },

  {
    name: (
      <span className="whitespace-nowrap">
        Existing Special
        <br />
        Selling Price / Margin
      </span>
    ),
    center: true,
  },

  {
    name: (
      <span className="whitespace-nowrap">
        New Special
        <br />
        Selling Price / Margin
      </span>
    ),
    center: true,
  },
  {
    name: (
      <span className="whitespace-nowrap">
        Diff in Special
        <br />
        Selling Price / Margin
      </span>
    ),
    center: true,
  },
  {
    name: (
      <span className="whitespace-nowrap">
        New Regular
        <br />
        Selling Price / Margin
      </span>
    ),
    center: true,
  },
  {
    name: "Explicit Content (e.c.)",
  },
  {
    name: "E.c. Subjects",
  },
  {
    name: "",
    center: true,
  },
];

export const BatchReviewProductsTableColumns = [
  {
    name: "DOMAIN",
    width: "100%",
  },
  {
    name: "Cost",
    center: true,
  },
  {
    name: (
      <span className="whitespace-nowrap">
        Selling Price
        <br />
        Margin, Profit
      </span>
    ),
    center: true,
  },
  {
    name: "Publisher Email",
  },
  {
    name: "Owner",
    center: true,
  },
  {
    name: "Prime",
    center: true,
  },
  {
    name: "Categories",
    center: true,
  },
  {
    name: "Tags",
    center: true,
  },
  {
    name: "Traffic",
    right: true,
  },
  {
    name: "DA",
    right: true,
  },
  {
    name: "DR",
    right: true,
  },
  {
    name: "SI",
    right: true,
  },
  {
    name: "",
    center: true,
  },
];

export const BatchUploadProductsTableColumns = [
  {
    name: "DOMAIN",
    width: "100%",
  },
  {
    name: "Cost",
    right: true,
  },
  {
    name: (
      <span className="whitespace-nowrap">
        Selling Price
        <br />
        Margin, Profit
      </span>
    ),
    right: true,
  },
  {
    name: "Publisher Email",
  },
  {
    name: "Owner",
    center: true,
  },
  {
    name: "Prime",
    center: true,
  },
  {
    name: "Categories",
    center: true,
  },
  {
    name: "Tags",
    center: true,
  },
  {
    name: "Traffic",
    right: true,
  },
  {
    name: "DA",
    right: true,
  },
  {
    name: "DR",
    right: true,
  },
  {
    name: "SI",
    right: true,
  },
];

export const DailyDealsTableColumn = [
  {
    name: "DOMAIN",
    key: "DOMAIN",
    width: "60%",
  },
  {
    name: "",
    key: "Language",
    width: "2.5%",
  },
  {
    name: "",
    key: "Rating",
    width: "2.5%",
  },
  {
    name: "DR",
    key: "DR",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Domain Rating(DR)" content="DR Description" />
    ),
  },
  {
    name: "DA",
    key: "DA",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Domain Authority (DA)" content="DA Description" />
    ),
  },

  {
    name: "SI",
    key: "SI",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Visibility index" content="SI Description" />
    ),
  },
  {
    name: "RD",
    key: "RD",
    allow_sort: true,
    width: "10%",
    tooltip: (
      <ColumnTooltip title="Referring Domain (RD)" content="RD Description" />
    ),
  },
  {
    name: "TRAFFIC",
    key: "TRAFFIC",
    allow_sort: true,
    width: "10%",
    tooltip: <ColumnTooltip title="Traffic" content="TRAFFIC Description" />,
  },
  {
    name: "PRICE",
    key: "PRICE",
    allow_sort: true,
    width: "10%",
  },
  {
    name: "DEAL",
    key: "DEAL",
    allow_sort: true,
    width: "10%",
  },
  {
    name: "action",
    key: null,
    width: "200px",
  },
];
