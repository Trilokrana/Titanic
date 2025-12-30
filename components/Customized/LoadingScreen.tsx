import { Spin } from "antd";
import { LoadingOutlined } from "@ant-design/icons";

export default function LoadingScreen() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center">
      <img
        src="/assets/svg/logo-light.svg"
        className="h-[25px] mb-5"
        alt="JustScale Logo"
      />
      <div
        style={{
          width: 24,
          height: 24,
          borderRadius: "50%",
          border: "2px solid #f1f0f1",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxSizing: "border-box",
        }}
      >
        <Spin
          indicator={
            <LoadingOutlined
              spin
              style={{
                fontSize: 24,
                color: "#7575E5",
                lineHeight: 1,
              }}
            />
          }
        />
      </div>
    </div>
  );
}
