"use client";

import { Button, Card, Space, Typography } from "antd";
import * as Sentry from "@sentry/nextjs";

const { Title, Paragraph } = Typography;

export default function TestSentryPage() {
  const testError = async () => {
    const response = await fetch("https://api.example.com/error");
    if (!response.ok) {
      throw new Error("Failed to fetch error");
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Title level={2}>Sentry Error Testing Page</Title>
      <Paragraph>
        Click the button below to test Sentry error handling. Check your Sentry
        dashboard to verify the error is being captured.
      </Paragraph>

      <Card>
        <Button type="primary" onClick={testError} block size="large">
          Test Sentry Error
        </Button>
      </Card>
    </div>
  );
}
