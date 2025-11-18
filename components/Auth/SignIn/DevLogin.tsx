import { Input } from "antd";
import { useState } from "react";
import Button from "../../Customized/Button";

export interface LoginComponentProps {
  apiUrl?: string;
  backUrl?: string;
  /* @default #FBCC26 */
  buttonBackgroundColor?: string;
  /* @default #111 */
  buttonColor?: string;
  logo?: string;
}

export const LoginComponent = ({
  apiUrl,
  backUrl,
  buttonBackgroundColor,
  buttonColor,
  logo,
}: LoginComponentProps) => {
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async () => {
    if (isBusy) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      const res = await fetch(apiUrl || `/api/login`, {
        method: "post",
        credentials: "include",
        body: JSON.stringify({ password }),
        headers: { "Content-Type": "application/json" },
      });

      const { message } = await res.json();

      if (res.status === 200) {
        window.location.reload();
      } else {
        setError(message);
        setBusy(false);
      }
    } catch (e) {
      setError("An error has occured.");
      setBusy(false);
    }

    return false;
  };

  return (
    <div className="h-screen w-screen p-10 flex items-center justify-center">
      <div className="w-full h-fit rounded-md shadow border border-outline-1 max-w-[300px] py-8 px-5 flex flex-col items-center gap-[15px]">
        <img src="/assets/svg/Linkbroker-Icon-Blue.svg" alt="" className="mb-4" />

        <Input.Password
          placeholder="Password"
          className="w-full"
          size="large"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !!password.length) {
              handleSubmit();
            }
          }}
        />
        {error?.length ? (
          <div className="w-full text-14 text-red-600">{error}</div>
        ) : (
          <></>
        )}
        <Button
          $color="#4285F4"
          className="h-[40px] w-full !text-white hover:!text-opacity-80 font-semibold"
          loading={isBusy}
          disabled={!!!password.length}
          onClick={handleSubmit}
        >
          Enter
        </Button>
      </div>
    </div>
  );
};
