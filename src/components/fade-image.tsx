"use client";
import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

// A photo that fades in once loaded instead of popping in. It renders visible
// (so it never stays hidden without JavaScript) and is hidden only while it is
// still loading after hydration; globals.css fades it in when it arrives.
export function FadeImage({
  alt,
  className,
  onLoad,
  onError,
  ...props
}: ImageProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (ref.current && !ref.current.complete) setLoading(true);
  }, []);
  return (
    <Image
      {...props}
      alt={alt}
      ref={ref}
      className={(className ? className + " " : "") + "fade-image"}
      data-loading={loading ? "" : undefined}
      onLoad={(event) => {
        setLoading(false);
        onLoad?.(event);
      }}
      // A broken image shows its alt text instead of staying hidden.
      onError={(event) => {
        setLoading(false);
        onError?.(event);
      }}
    />
  );
}
