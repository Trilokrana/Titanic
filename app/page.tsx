"use client";

import { Alert, Button, Card, Flex, Space, Tag, Typography, theme as antdTheme } from "antd";
import ThemeSwitcher from "@/components/theme-switcher";

const { Title, Paragraph, Text } = Typography;

export default function Home() {
  const { token } = antdTheme.useToken();

  return (
    <Flex
      vertical
      justify="center"
      align="center"
      style={{
        minHeight: "100vh",
        background: token.colorBgLayout,
        paddingInline: token.paddingXL,
        paddingBlock: token.paddingXL
      }}>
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
              Customize Your Workspace
            </Title>
            <Text type="secondary">
              Switch between preset themes to preview how design tokens shape Ant Design components.
            </Text>
          </div>
          <ThemeSwitcher />
        </Flex>

        <Space
          direction="vertical"
          size="large"
          style={{ marginTop: token.marginXL, width: "100%" }}>
          <Alert
            type="info"
            message="Tip"
            description="Use the controls below to see buttons and tags inherit the active theme tokens."
            showIcon
          />

          <Flex wrap gap="large" align="stretch">
            <Card
              title="Actions"
              variant="borderless"
              style={{ flex: 1, minWidth: 260 }}
              styles={{
                header: {
                  borderBottom: `1px solid ${token.colorBorderSecondary}`
                }
              }}>
              <Space direction="vertical" size="middle" style={{ width: "100%" }}>
                <Paragraph>
                  Primary components adopt the active <Text code>colorPrimary</Text>, while outlines
                  use <Text code>colorBorder</Text>.
                </Paragraph>
                <Space wrap>
                  <Button type="primary">Primary Action</Button>
                  <Button type="default">Secondary Action</Button>
                  <Button type="dashed">Dashed Action</Button>
                </Space>
              </Space>
            </Card>

            <Card
              title="Status"
              variant="borderless"
              style={{ flex: 1, minWidth: 260 }}
              styles={{
                header: {
                  borderBottom: `1px solid ${token.colorBorderSecondary}`
                }
              }}>
              <Space direction="vertical" size="middle" style={{ width: "100%" }}>
                <Paragraph>
                  Tags, backgrounds, and text adapt automatically to match the current theme
                  palette.
                </Paragraph>
                <Space wrap>
                  <Tag color="processing">Processing</Tag>
                  <Tag color="success">Success</Tag>
                  <Tag color="warning">Warning</Tag>
                  <Tag color="error">Error</Tag>
                </Space>
              </Space>
            </Card>
          </Flex>
        </Space>
      </Card>
    </Flex>
  );
}
