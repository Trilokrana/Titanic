
export default function LoadingScreen() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center">
      <img
        src={"/assets/svg/logo-light.svg"}
        className="h-[25px] mb-5"
        alt="JustScale Logo"
      />
      {/* <Loader className="!fill-[#7575E5]" /> */}
    </div>
  );
}
