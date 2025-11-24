import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getMessages } from "next-intl/server"
import { notFound } from "next/navigation"
import { routing } from "@/i18n/routing"
import ThemeProvider from "@/components/theme-provider"
import { AntdRegistry } from "@ant-design/nextjs-registry"
import { cookies } from "next/headers"
import { ThemeKey } from "@/lib/theme-utils"
import { euclidCircular } from "../fonts/euclid-circular-b"
import "../globals.css"
import "@ant-design/v5-patch-for-react-19"
import "antd/dist/reset.css"
import { App } from "antd" 

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  const messages = await getMessages()

  const cookieStore = await cookies()
  const themeKey = (cookieStore.get("linkbroker-theme")?.value ?? "light") as ThemeKey

  return (
    <html lang={locale} className={themeKey} suppressHydrationWarning>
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
            `
          }}
        />
      </head>
      <body className={`${euclidCircular.className} antialiased`}>
        <AntdRegistry>
          <ThemeProvider _defaultThemeKey={themeKey}>
            <NextIntlClientProvider messages={messages} locale={locale}>
              {/* 2. Wrap children with App to enable hooks like useApp() */}
              <App>
                {children}
              </App>
            </NextIntlClientProvider>
          </ThemeProvider>
        </AntdRegistry>
      </body>
    </html>
  )
}
