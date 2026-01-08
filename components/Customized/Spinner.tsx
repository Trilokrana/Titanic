import clsx from "clsx";
import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";

type SpinnerProps = {
  size?: number;
  color?: string;
  className?: string;
};

export default function Spinner({ size = 32, color, className }: SpinnerProps) {
  const borderWidth = Math.max(2, Math.round(size / 10));

  return (
    <div
      className={clsx("rounded-full relative", className)}
      style={{
        width: size,
        height: size,
      }}
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          border: `${borderWidth}px solid #f1f0f1`,
          boxSizing: "border-box",
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <Spin
          className="text-gray-400"
          indicator={
            <LoadingOutlined
              spin
              style={{
                fontSize: size,
                ...(color && { color }),
              }}
            />
          }
        />
      </div>
    </div>
  );
}
