"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { DropdownMenu } from "radix-ui";

// A share icon on project cards and pages. Clicking it opens a small menu of
// places to share the project's public page: WhatsApp, Facebook, X and Copy
// link, plus the phone's own share sheet where the browser offers one.
export function shareLinks(url: string, title: string) {
  const text = title + " – Wassa East Project Tracker";
  return [
    {
      name: "WhatsApp",
      href: "https://wa.me/?text=" + encodeURIComponent(text + "\n" + url),
    },
    {
      name: "Facebook",
      href:
        "https://www.facebook.com/sharer/sharer.php?u=" +
        encodeURIComponent(url),
    },
    {
      name: "X",
      href:
        "https://x.com/intent/post?text=" +
        encodeURIComponent(text) +
        "&url=" +
        encodeURIComponent(url),
    },
  ];
}

const noSubscribe = () => () => {};

export function ShareButton({ slug, title }: { slug: string; title: string }) {
  const [copied, setCopied] = useState(false),
    // Read on the client only, so server and first render agree.
    origin = useSyncExternalStore(
      noSubscribe,
      () => window.location.origin,
      () => "",
    ),
    canShare = useSyncExternalStore(
      noSubscribe,
      () => typeof navigator.share === "function",
      () => false,
    ),
    url = origin + "/projects/" + slug;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link", url);
    }
  }
  async function more() {
    try {
      await navigator.share({
        title,
        text: title + " – Wassa East Project Tracker",
        url,
      });
    } catch {
      // Closing the share sheet is not an error.
    }
  }
  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            className="project-action share-action"
            aria-label={"Share " + title}
          >
            <Share2 aria-hidden="true" />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            className="share-menu"
            align="end"
            sideOffset={6}
            collisionPadding={12}
          >
            <DropdownMenu.Label className="share-menu-label">
              Share
            </DropdownMenu.Label>
            {shareLinks(url, title).map((l) => (
              <DropdownMenu.Item key={l.name} asChild>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.name}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </DropdownMenu.Item>
            ))}
            <DropdownMenu.Item onSelect={() => void copy()}>
              <Link2 aria-hidden="true" />
              Copy link
            </DropdownMenu.Item>
            {canShare && (
              <DropdownMenu.Item onSelect={() => void more()}>
                More options…
              </DropdownMenu.Item>
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {copied && (
        <span className="share-copied" role="status">
          <Check aria-hidden="true" /> Link copied
        </span>
      )}
    </>
  );
}
