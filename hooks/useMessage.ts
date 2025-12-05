import { App } from "antd";

/**
 * Custom hook to use Ant Design message API with context support.
 * This hook uses App.useApp() to access the message API, which properly
 * consumes context like dynamic theme, unlike the static message import.
 *
 * @example
 * ```tsx
 * const message = useMessage();
 * message.success("Operation successful!");
 * ```
 */
export function useMessage() {
  const { message } = App.useApp();
  return message;
}
