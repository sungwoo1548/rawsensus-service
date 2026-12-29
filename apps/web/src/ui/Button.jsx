import React from "react";

/** @param {React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "plain" | "primary" }} props */
export default function Button({
  variant = "plain",
  className = "",
  type = "button",
  ...props
}) {
  const classes = [variant === "plain" ? "" : variant, className]
    .filter(Boolean)
    .join(" ");
  return <button type={type} className={classes || undefined} {...props} />;
}
