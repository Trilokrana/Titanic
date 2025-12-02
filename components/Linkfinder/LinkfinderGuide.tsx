"use client";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";

const LinkfinderGuide = () => {
  const t = useTranslations("global");
  const lang = useLocale();
  return (
    <>
      <section className="w-full text-center bg-white dark:bg-[#FFFFFF0D] rounded-[8px] p-[32px] border border-[#E5E7EB] dark:border-[#FFFFFF1A]">
        <h2 className="text-2xl font-semibold text-content dark:text-[#d9d9d9]">
          {lang === "de" ? (
            <>
              So funktioniert der
              <span className="text-[#3e4fea] dark:text-[#e1ff00]"> link</span>
              finder
            </>
          ) : (
            <>
              Here's how the{" "}
              <span className="text-[#3e4fea] dark:text-[#e1ff00]"> link</span>
              finder works
            </>
          )}
        </h2>
        <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
          {t(
            "Erhalte innerhalb von wenigen Sekunden Backlink-Empfehlungen, die deine Google Rankings nachhaltig in TOP-Positionen befördern. Alles was du dazu brauchst ist ein Keyword und deine Domain.",
          )}
          {t("Unser")}
          <span className="text-[#3e4fea] dark:text-[#e1ff00]"> link</span>
          finder
          {t(
            " erledigt den Rest für dich - vollautomatisch und zu 100% datenbasiert!",
          )}
        </p>
      </section>

      <section className="mt-[32px] w-full text-left bg-white dark:bg-[#FFFFFF0D] rounded-[8px] p-[32px] border border-[#E5E7EB] dark:border-[#FFFFFF1A]">
        <h3 className="text-xl font-semibold text-content dark:text-[#d9d9d9]">
          {t("So startest du mit dem")}
          <span className="text-[#3e4fea] dark:text-[#e1ff00]"> link</span>
          finder:
        </h3>
        <div className="flex gap-10 mt-5 pb-5 border-b dark:border-[#FFFFFF1A]">
          <div className="w-7/12">
            <h4 className="text-lg font-semibold text-content dark:text-[#d9d9d9]">
              1. {t("Projekt definieren")}
            </h4>
            <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
              {t(
                "Als erstes gibst du die Website/Domain ein, für die du Backlinks aufbauen möchtest. Wenn du deine Website bereits als Projekt angelegt hast, wird sie dir direkt vorgeschlagen. Wenn du noch kein Projekt angelegt hast, kannst du das direkt bei der Eingabe tun. Anschließend bestätigst du deine Eingabe.",
              )}
            </p>
          </div>
          <div className="w-5/12">
            <Image
              height={300}
              width={600}
              className="w-full rounded-lg"
              alt=""
              src={
                lang === "de"
                  ? "/assets/svg/linkfinder-guide-1.svg"
                  : "/assets/png/linkfinder-guide-1.png"
              }
            />
          </div>
        </div>
        <div className="flex gap-10 mt-5 pb-5 border-b dark:border-[#FFFFFF1A]">
          <div className="w-7/12">
            <h4 className="text-lg font-semibold text-content dark:text-[#d9d9d9]">
              2. {t("Keyword definieren")}
            </h4>
            <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
              {t(
                "Im zweiten Schritt gibst du das Keyword ein, dessen Position bei Google du verbessern möchtest und definierst das dazugehörige Land. Dadurch wird sichergestellt, dass wir auch die richtigen Google Suchergebnisse analysieren.",
              )}
            </p>
          </div>
          <div className="w-5/12">
            <Image
              height={300}
              width={600}
              className="w-full rounded-lg"
              alt=""
              src={
                lang === "de"
                  ? "/assets/svg/linkfinder-guide-2.svg"
                  : "/assets/png/linkfinder-guide-2.png"
              }
            />
          </div>
        </div>
        <div className="flex gap-10 mt-5 pb-5 border-b dark:border-[#FFFFFF1A]">
          <div className="w-7/12">
            <h4 className="text-lg font-semibold text-content dark:text-[#d9d9d9]">
              3. {t("Potenzial analysieren")}
            </h4>
            <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
              {t(
                "Sobald unsere KI alle wichtigen Datenpunkte analysiert und ausgewertet hat, kannst du mit Hilfe des Domain Rating (DR) sowie den verweisenden Domains (RD) das Potenzial einschätzen. Die Zielposition dient als Richtwert und zeigt die Position an, die unserer Ansicht nach realistisch wäre.",
              )}
            </p>
          </div>
          <div className="w-5/12">
            <Image
              height={300}
              width={600}
              className="w-full rounded-lg"
              alt=""
              src={
                lang === "de"
                  ? "/assets/svg/linkfinder-guide-3.svg"
                  : "/assets/png/linkfinder-guide-3.png"
              }
            />
          </div>
        </div>
        <div className="flex gap-10 mt-5 pb-5 border-b dark:border-[#FFFFFF1A]">
          <div className="w-7/12">
            <h4 className="text-lg font-semibold text-content dark:text-[#d9d9d9]">
              4. {t("Backlinks auswählen")}
            </h4>
            <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
              {t(
                "Die angezeigten Link-Empfehlungen sind 100% datenbasiert und bereits anhand unseres Ai Scorings vorsortiert. Das Scoring basiert auf über 20 Faktoren und berechnet welcher Backlink der wertvollste ist und den höchsten, positiven Einfluss auf deine Google Rankings haben wird.",
              )}
            </p>
          </div>
          <div className="w-5/12">
            <Image
              height={300}
              width={600}
              className="w-full rounded-lg"
              alt=""
              src={
                lang === "de"
                  ? "/assets/svg/linkfinder-guide-4.svg"
                  : "/assets/png/linkfinder-guide-4.png"
              }
            />
          </div>
        </div>
        <div className="flex gap-10 mt-5 pb-5 border-b dark:border-[#FFFFFF1A]">
          <div className="w-7/12">
            <h4 className="text-lg font-semibold text-content dark:text-[#d9d9d9]">
              5. {t("Buchung abschließen")}
            </h4>
            <p className="mt-5 text-14 text-[#8a909c] dark:text-[#d9d9d9]">
              {t(
                'Du hast dich entschieden? Sehr gut! Klicke bei den ausgewählten Backlinks einfach auf den Warenkorb - hast du alle Links markiert, klickst du einfach auf "weiter". Auf der nächsten Seite kannst du nochmal vergleichen und falls nötig einzelne Positionen entfernen. Dann klickst du auf "zur Kasse".',
              )}
            </p>
          </div>
          <div className="w-5/12">
            <Image
              height={300}
              width={600}
              className="w-full rounded-lg"
              alt=""
              src={
                lang === "de"
                  ? "/assets/svg/linkfinder-guide-5.svg"
                  : "/assets/png/linkfinder-guide-5.png"
              }
            />
          </div>
        </div>
      </section>
    </>
  );
};

export default LinkfinderGuide;
