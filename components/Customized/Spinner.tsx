import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import clsx from "clsx";

type SpinnerProps = {
  size?: number;
  className?: string;
};

export default function Spinner({ size = 32, className }: SpinnerProps) {
  const borderWidth = Math.max(2, Math.round(size / 10));

  return (
    <div
      className={clsx("rounded-full flex items-center justify-center", className)}
      style={{
        width: size,
        height: size,
        border: `${borderWidth}px solid #f1f0f1`,
        boxSizing: "border-box",
      }}
    >
      <Spin
        indicator={
          <LoadingOutlined
            spin
            style={{
              fontSize: size,
              lineHeight: 1,
            }}
          />
        }
      />
    </div>
  );
}
