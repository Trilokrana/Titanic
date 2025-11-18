import { ArrowIcon } from "../Icons";

export default function TrendIcon({ trend = "" }) {
  switch (trend) {
    case "UPWARD":
      return <ArrowIcon className="stroke-[1.4px] stroke-[#369F17]" />;
      break;

    case "DOWNWARD":
      return (
        <ArrowIcon className="stroke-[1.4px] stroke-[#BC1D12]  rotate-[90deg]" />
      );
      break;

    case "SIDEWAYS":
      return (
        <ArrowIcon className="stroke-[1.4px] stroke-[#98A2B3] rotate-[45deg]" />
      );
      break;

    default:
      return <></>;
      break;
  }
}
