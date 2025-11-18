import { Popover, PopoverProps } from "antd";

interface CustomTooltipProps extends PopoverProps {
  hidden?: boolean;
}

export default function CustomTooltip(props: CustomTooltipProps) {
  if (props.hidden) {
    return <>{props.children}</>;
  }

  return (
    <Popover
      placement="bottom"
      overlayClassName="ant-popover-dark"
      {...props}
    />
  );
}
