import { Spinner } from "flowbite-react";

export default function LoadingScreen() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center">
      <img
        src={"/assets/svg/logo-light.svg"}
        className="h-[25px] mb-5"
        alt="JustScale Logo"
      />
      <Spinner className="!fill-[#7575E5] size-6 bg-secondary/50" />
    </div>
  );
}
