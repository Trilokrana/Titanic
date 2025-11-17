"use client"

import { Alert, Button, Card, Flex, Space, Tag, Typography, theme as antdTheme } from "antd"
import ThemeSwitcher from "@/components/theme-switcher"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"

const { Title, Paragraph, Text } = Typography

export default function Home() {
  const { token } = antdTheme.useToken()
  const t = useTranslations("Home")

  return (
    <Flex
      vertical
      justify="center"
      align="center"
      style={{
        minHeight: "100vh",
        background: token.colorBgLayout
      }}>
      <p className=""></p>
      <Card
        style={{
          width: "100%",
          maxWidth: 960,
          boxShadow: token.boxShadowTertiary
        }}
        styles={{
          body: {
            padding: token.paddingXL
          }
        }}
        className="">
        <Flex justify="space-between" align="center" wrap gap="middle">
          <div>
            <Title level={3} style={{ marginBottom: token.marginXXS }}>
              <Link href="/hello">{t("title")}</Link>
            </Title>
            <Text type="secondary">{t("subtitle")}</Text>
          </div>
          <ThemeSwitcher />
        </Flex>

        <Space
          direction="vertical"
          size="large"
          style={{ marginTop: token.marginXL, width: "100%" }}>
          <Alert type="info" message={t("tip.title")} description={t("tip.description")} showIcon />

          <Flex wrap gap="large" align="stretch">
            <Card
              title={t("actions.title")}
              variant="borderless"
              style={{ flex: 1, minWidth: 260 }}
              styles={{
                header: {
                  borderBottom: `1px solid ${token.colorBorderSecondary}`
                }
              }}>
              <Space direction="vertical" size="middle" style={{ width: "100%" }}>
                <Paragraph>
                  {t("actions.description")} <Text code>colorPrimary</Text>,{" "}
                  {t("actions.description2")} <Text code>colorBorder</Text>.
                </Paragraph>
                <Space wrap>
                  <Button type="primary">{t("actions.primary")}</Button>
                  <Button type="default">{t("actions.secondary")}</Button>
                  <Button type="dashed">{t("actions.dashed")}</Button>
                </Space>
              </Space>
            </Card>

            <Card
              title={t("status.title")}
              variant="borderless"
              style={{ flex: 1, minWidth: 260 }}
              styles={{
                header: {
                  borderBottom: `1px solid ${token.colorBorderSecondary}`
                }
              }}>
              <Space direction="vertical" size="middle" style={{ width: "100%" }}>
                <Paragraph>{t("status.description")}</Paragraph>
                <Space wrap>
                  <Tag color="processing">{t("status.processing")}</Tag>
                  <Tag color="success">{t("status.success")}</Tag>
                  <Tag color="warning">{t("status.warning")}</Tag>
                  <Tag color="error">{t("status.error")}</Tag>
                </Space>
              </Space>
            </Card>
          </Flex>
        </Space>
      </Card>
    </Flex>
  )
}
