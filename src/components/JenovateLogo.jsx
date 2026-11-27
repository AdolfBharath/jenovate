import React from "react";
import brandAssets from "../data/brandAssets.js";

/**
 * Centralized official Jenovate logo component.
 * Preserves exact aspect ratio and official colors across all surfaces.
 */
export default function JenovateLogo({
  className = "jv-brand-logo",
  variant = "default",
  width = brandAssets.logoWidth,
  height = brandAssets.logoHeight,
  alt = brandAssets.logoAlt,
  style,
  ...rest
}) {
  const img = (
    <img
      src={brandAssets.logo}
      alt={alt}
      width={width}
      height={height}
      loading="eager"
      decoding="async"
      draggable={false}
      className={variant === "badge" ? `jv-brand-logo ${className}`.trim() : className}
      style={style}
      {...rest}
    />
  );

  if (variant === "badge") {
    return (
      <span
        className="jv-brand-logo-badge"
        style={{
          display: "inline-flex",
          alignItems: "center",
          padding: "8px 14px",
          borderRadius: "12px",
          backgroundColor: "#ffffff",
          boxShadow: "0 2px 10px rgba(15, 35, 66, 0.14)",
        }}
      >
        {img}
      </span>
    );
  }

  return img;
}
