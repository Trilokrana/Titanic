import Spinner from "./Spinner";

export default function LoadingScreen() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center">
      <img
        src="/assets/svg/logo-light.svg"
        className="h-[25px] mb-5"
        alt="JustScale Logo"
      />
      <Spinner size={24} color="#7575E5" />
    </div>
  );
}
