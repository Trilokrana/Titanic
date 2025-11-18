import React from "react";

export default function Show({ IF = false, children = <></> }) {
  if (IF) {
    return children;
  } else {
    return <></>;
  }
}
