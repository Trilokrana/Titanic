import React, { useMemo } from "react";

export default function Stepper({
  children,
  activeIndex,
}: {
  children: any;
  activeIndex: number;
}) {
  const views = useMemo(() => React.Children.toArray(children), [children]);

  return <div>{views[activeIndex]}</div>;
}
