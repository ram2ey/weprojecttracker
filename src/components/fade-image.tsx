"use client";
import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

// A photo that fades in once loaded instead of popping in. It renders visible
// (so it never stays hidden without JavaScript) and is hidden only while it is
// still loading after hydration; globals.css fades it in when it arrives.
//
// Load and error are watched on the element itself, not through next/image's
// onLoad/onError props: given onError, next/image re-assigns img.src after
// hydration, which rewrites the attribute and downloads the photo again.
export function FadeImage({ alt, className, ...props }: ImageProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const img = ref.current;
    if (!img || img.complete) return;
    setLoading(true);
    // A broken image shows its alt text instead of staying hidden.
    const done = () => setLoading(false);
    img.addEventListener("load", done);
    img.addEventListener("error", done);
    return () => {
      img.removeEventListener("load", done);
      img.removeEventListener("error", done);
    };
  }, []);
  return (
    <Image
      {...props}
      alt={alt}
      ref={ref}
      className={(className ? className + " " : "") + "fade-image"}
      data-loading={loading ? "" : undefined}
    />
  );
}
