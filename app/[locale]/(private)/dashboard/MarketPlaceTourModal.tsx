import { Modal } from "antd";
import React from "react";

const MarketPlaceTourModal = ({
  isModalOpen,
  handleCancel,
}: {
  isModalOpen: boolean;
  handleCancel: () => void;
}) => {
  return (
    <Modal
      title="Marketplace Tour"
      closable={{ "aria-label": "Custom Close Button" }}
      open={isModalOpen}
      onCancel={handleCancel}
      footer={null}
      width={800}
    >
      <div>
        <iframe
          className="w-full rounded-[12px] aspect-video"
          src="https://www.youtube.com/embed/qia_ouPlwxc?si=7nvG34EPoyOw9smM"
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        ></iframe>
      </div>
    </Modal>
  );
};

export default MarketPlaceTourModal;
