import React, { useEffect, useRef, useState } from "react";

/**
 * Shared image component with explicit dimensions, lazy/priority loading,
 * smooth reveal on decode, and a clean branded fallback if loading fails.
 */
export default function OptimizedImage({
  src,
  alt = "",
  width,
  height,
  className = "",
  fallbackClassName = "",
  priority = false,
  loading,
  decoding = "async",
  fetchPriority,
  style,
  fallbackText = "Jenovate",
  onLoad,
  onError,
  ...rest
}) {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackText}
        className={fallbackClassName || className}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #edf4ff 0%, #dce9fc 100%)",
          color: "#086bd8",
          fontWeight: 700,
          fontSize: "0.85rem",
          letterSpacing: "0.02em",
          ...style,
        }}
      >
        <span>{fallbackText}</span>
      </div>
    );
  }

  const resolvedLoading = loading ?? (priority ? "eager" : "lazy");
  const resolvedFetchPriority = fetchPriority ?? (priority ? "high" : undefined);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={resolvedLoading}
      decoding={decoding}
      fetchPriority={resolvedFetchPriority}
      className={className}
      style={{
        opacity: loaded ? 1 : 0.01,
        transition: "opacity 220ms cubic-bezier(0.16, 1, 0.3, 1)",
        ...style,
      }}
      onLoad={(e) => {
        setLoaded(true);
        if (onLoad) onLoad(e);
      }}
      onError={(e) => {
        setFailed(true);
        if (onError) onError(e);
      }}
      {...rest}
    />
  );
}
