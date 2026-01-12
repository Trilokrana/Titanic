import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import ThemeProvider from "@/components/theme-provider";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { cookies } from "next/headers";
import { ThemeKey } from "@/lib/theme-utils";

import { euclidCircular } from "@/app/fonts/euclid-circular-b";
import "../globals.css";
// import "antd/dist/reset.css";

import { App } from "antd";
import StyledComponentsRegistry from "@/utils/registry";
import AppWrapper from "@/components/AppWrapper";
import Script from "next/script";
import { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://app.linkbroker.de"),
  title: {
    default: "Linkbroker",
    template: `%s | Linkbroker`,
  },
  description:
    "Entdecke tausende Publisher und buche Backlinks zu unschlagbaren Konditionen",
  keywords: [
    "Backlinks",
    "Linkbroker",
    "Publisher",
    "Backlink",
    "Backlink Tool",
  ],
  alternates: {
    canonical: "https://app.linkbroker.de",
  },
  openGraph: {
    title: "Linkbroker: Das ultimative Backlink-Tool",
    description:
      "Entdecke tausende Publisher und buche Backlinks zu unschlagbaren Konditionen",
    type: "website",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
      },
    ],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages({ locale });

  const cookieStore = await cookies();
  const themeKey = (cookieStore.get("linkbroker-theme")?.value ??
    "light") as ThemeKey;

  return (
    <html
      lang={locale}
      className={`${themeKey} ${euclidCircular.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = document.cookie
                    .split('; ')
                    .find(row => row.startsWith('linkbroker-theme='))
                    ?.split('=')[1] || '${themeKey}';
                  if (['light', 'dark', 'sunset'].includes(theme)) {
                    document.documentElement.classList.remove('light', 'dark', 'sunset');
                    document.documentElement.classList.add(theme);
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`${euclidCircular.className} antialiased`}>
        {/* GTM noscript */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NQHZMT5"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        <AntdRegistry>
          <StyledComponentsRegistry>
            <ThemeProvider _defaultThemeKey={themeKey}>
              <NextIntlClientProvider messages={messages} locale={locale}>
                <App>
                  <AppWrapper>{children}</AppWrapper>
                </App>
              </NextIntlClientProvider>
            </ThemeProvider>
          </StyledComponentsRegistry>
        </AntdRegistry>

        {/* Scripts from _document.tsx */}
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-NQHZMT5');
            `,
          }}
        />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-14PT68J2LE"
          strategy="afterInteractive"
        />
        <Script
          id="gtag-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-14PT68J2LE')
            `,
          }}
        />
        <Script
          src="https://sos-de-fra-1.exo.io/cdn-adv/MOJAsIKXmlZZKSnJInRDGODyBCI2viOKDcun-adv.js"
          data-cutrid="MOJAsIKXmlZZKSnJInRDGODyBCI2viOKDcun"
          data-acccurrency="EUR"
          data-acctimezone="Europe/Berlin"
          id="adv-script"
          strategy="afterInteractive"
        />
        <Script src="/static/script.js" strategy="afterInteractive" />
        <Script
          id="intercom-snippet"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.intercomSettings = {
                api_base: "https://api-iam.intercom.io",
                app_id: "n8b6b65l",
                custom_launcher_selector: "#launch-chat"
              };
              (function(){
                var w = window;
                var ic = w.Intercom;
                if (typeof ic === "function") {
                  ic('reattach_activator');
                  ic('update', w.intercomSettings);
                  return;
                }
                var d = document;
                var i = function(){ i.c(arguments); };
                i.q = [];
                i.c = function(args){ i.q.push(args); };
                w.Intercom = i;
                function l(){
                  var s = d.createElement('script');
                  s.type = 'text/javascript';
                  s.async = true;
                  s.src = 'https://widget.intercom.io/widget/n8b6b65l';
                  var x = d.getElementsByTagName('script')[0];
                  x.parentNode.insertBefore(s, x);
                }
                if (document.readyState === 'complete') {
                  l();
                } else if (w.attachEvent) {
                  w.attachEvent('onload', l);
                } else {
                  w.addEventListener('load', l, false);
                }
              })();
            `,
          }}
        />
      </body>
    </html>
  );
}
