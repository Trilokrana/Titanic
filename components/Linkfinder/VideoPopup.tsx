import { InformationCircleIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { FC } from "react";

interface VideoPopupProps {
  onClose: () => void;
}

const VideoPopup: FC<VideoPopupProps> = ({ onClose }) => {
  return (
    <div className="w-[244px] p-[16px] bg-[#0C111D] absolute bottom-2 left-2 rounded-lg border border-[#1F242F]">
      <div className="flex justify-between text-[#CECFD2]">
        <div className="flex gap-1 items-center">
          <InformationCircleIcon className="w-[16px]" />
          <span>Brauchst du Hilfe?</span>
        </div>
        <button className="w-[16px] hover:opacity-80" onClick={onClose}>
          <XMarkIcon />
        </button>
      </div>
      <div className="mt-4 w-full">
        <iframe
          className="w-full rounded-[12px] aspect-video"
          src="https://www.youtube.com/embed/onZ7Aw3ZpPk?autoplay=0&controls=1&modestbranding=1&rel=0"
          title="YouTube video player"
          frameBorder={0}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <div className="flex flex-col mt-4">
        <button
          id="launch-chat"
          className="border border-[#CECFD2] text-12 text-[#CECFD2] rounded-lg py-1 hover:opacity-80"
        >
          Live Chat starten!
        </button>
        <button className="border border-[#CECFD2] text-12 text-[#CECFD2] rounded-lg py-1 mt-4 hover:opacity-80">
          Kostenlose Tour buchen!
        </button>
      </div>
    </div>
  );
};

export default VideoPopup;
