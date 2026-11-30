import Link from "next/link";
import { archPath, brandGreen, brandRed, keystonePath } from "@/lib/brand-mark";

export function SiteBrand({
  className = "",
  staff = false,
}: {
  className?: string;
  staff?: boolean;
}) {
  return (
    <Link href="/" className={`constituency-brand ${className}`}>
      <span className="brand-lockup">
        <svg
          className="brand-mark"
          viewBox="36 51 184 150"
          aria-hidden="true"
          focusable="false"
        >
          <path fill={brandGreen} d={archPath} />
          <path fill={brandRed} d={keystonePath} />
        </svg>
        <span className="brand-wordmark">
          <span className="brand-name">Wassa East</span>{" "}
          <span className="brand-tagline">Project Tracker</span>
        </span>
      </span>
      {staff && (
        <span className="constituency-brand-label">Staff workspace</span>
      )}
    </Link>
  );
}
