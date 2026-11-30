"use client";
import { ViewTransition, type ReactNode } from "react";
import { usePathname } from "next/navigation";

// Animates page changes. Links tag their navigation with transitionTypes:
// "tab" (the app's tab bar), "nav-forward" (into a project or story) and
// "nav-back" (return links). Untyped navigations, such as Android's back
// button, get a quick crossfade. globals.css plays these only in the Android
// app; on the website, page changes stay instant.
const pageClass = {
  tab: "tab-switch",
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "page-fade",
};

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    // A new key per page makes the old and new page a shared pair.
    <ViewTransition
      key={pathname}
      name="page"
      share={pageClass}
      enter="none"
      exit="none"
      default="none"
    >
      <div className="page-view">{children}</div>
    </ViewTransition>
  );
}
