import { ModalProps } from "antd";
import Button from "../../Customized/Button";
import Modal from "../../Customized/Modal";
import styled from "styled-components";

const StyledModal = styled(Modal)`
  .ant-modal-header {
    background: #313141;
    padding: 30px;
  }
  .ant-modal-body {
    padding: 0px;
  }
`;

export default function SEOAgencyModal(props: ModalProps) {
  return (
    <StyledModal
      {...props}
      width={860}
      centered
      title={
        <div className="text-[#FFFFFF] ">
          SEO Agentur? <span className="text-[#FF642D]">Specht GmbH!</span>
        </div>
      }
      footer={null}
    >
      <div className="grid grid-cols-3">
        <div className="col-span-2 p-[30px]">
          <div className="text-20 leading-[30px] text-content font-semibold">
            Du suchst die beste SEO-Agentur?
            <br />
            Das ist unsere TOP Empfehlung!
          </div>

          <ul className="mt-[10px] mb-[20px] pl-[14px] text-14 leading-[30px] text-content">
            <li>
              <div className="font-semibold">
                Maßgeschneiderte SEO-Strategien:{" "}
              </div>
              <div>Gezielte Ansätze für Top-Platzierungen auf Google</div>
            </li>
            <li>
              <div className="font-semibold">Beeindruckender Trackrecord: </div>
              <div>Über 500 erfolgreiche SEO-Projekte abgeschlossen</div>
            </li>
            <li>
              <div className="font-semibold">Starkes Team: </div>
              <div>Umsetzung von echten SEO-Experten</div>
            </li>
          </ul>

          <div className="text-14 leading-24 text-content">
            “Unsere SEO Strategie ist hundertfach erprobt, verfeinert und
            ständig aktualisiert. Wir setzen SEO für dich so um, als wäre es
            unsere eigene Domain. Die Summe aller Leistungen befördern deine
            Website ganz nach oben auf Spitzenpositionen.” -{" "}
            <span className="font-semibold">Timo Specht, </span>
            München
          </div>
        </div>
        <div className="col-span-1 flex flex-col items-center justify-end gap-[30px] p-[30px]">
          <img src="/assets/svg/specht.svg" alt="" />
          <img src="/assets/svg/seo.svg" alt="" />
        </div>

        <div className="col-span-3 h-[88px] w-100 bg-[#313141] flex p-[30px] gap-4">
          <div className="flex">
            <img src="/assets/svg/empfohlen.svg" alt="" className="w-full" />
          </div>
          <div className="flex justify-end flex-1">
            <img src="/assets/svg/seo-ads.svg" alt="" className="w-[678px]" />
          </div>
        </div>
        <div className="col-span-3 flex justify-center p-[30px]">
          <a href="https://www.timospecht.de/kontakt/" target="_blank">
            <Button
              $color="#FF642D"
              type="primary"
              size="large"
              className="w-[350px] font-medium"
            >
              Termin vereinbaren!
            </Button>
          </a>
        </div>
      </div>
    </StyledModal>
  );
}
