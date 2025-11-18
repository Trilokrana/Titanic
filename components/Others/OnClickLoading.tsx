import React, { useState, cloneElement, ReactElement, MouseEvent } from "react";

type OnClickLoadingProps = {
  children: ReactElement<{
    loading?: boolean;
    onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  }>;
};

const OnClickLoading: React.FC<OnClickLoadingProps> = ({ children }) => {
  const [loading, setLoading] = useState(false);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    setLoading(true);

    if (children.props.onClick) {
      children.props.onClick(e);
    }
  };

  return cloneElement(children, {
    loading,
    onClick: handleClick,
  });
};

export default OnClickLoading;
