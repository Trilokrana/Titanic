import { DownloadOutlined } from "@ant-design/icons";
import Button from "@/components/Customized/Button";
import { useEffect, useState } from "react";
import { downloadFile } from "@/utils/functions";

interface FileDownloadButtonProps {
  fileLink: string;
  fileName: string;
  className?: string;
}

export default function FileDownloadButton({
  fileLink,
  fileName,
  className = "",
}: FileDownloadButtonProps) {
  const [downloadingDisavowFile, setDownloadingDisavowFile] = useState(false);

  const downloadDisavowFile = async () => {
    downloadFile(fileLink, fileName, () => setDownloadingDisavowFile(false));
  };
  useEffect(() => {
    if (downloadingDisavowFile) {
      downloadDisavowFile();
    }
  }, [downloadingDisavowFile]);

  return (
    <Button
      loading={downloadingDisavowFile}
      onClick={() => {
        if (fileLink?.length) setDownloadingDisavowFile(true);
      }}
      icon={<DownloadOutlined />}
      className={
        "h-[38px] w-[38px] min-w-[38px] flex items-center justify-center " +
        className
      }
    />
  );
}
