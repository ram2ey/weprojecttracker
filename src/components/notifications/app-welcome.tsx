"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Dialog } from "radix-ui";
import { BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppMode } from "@/components/app-shell";
import { archPath, brandGreen, brandRed, keystonePath } from "@/lib/brand-mark";
import {
  dismissInvite,
  enablePhoneAlerts,
  usePhoneState,
  useSummary,
} from "./notification-client";
import { useEnableAlerts } from "./phone-alerts";

// Shown once, the first time the Android app opens: what the app is for, and
// a single tap that brings up Android's own Allow/Don't allow dialog. Android
// and Google recommend asking in context like this rather than showing the
// system dialog unexplained. The website itself never shows this card.
const welcomedKey = "wassa.app.welcomed";
export const welcomedEvent = "wassa-app-welcomed";

export function welcomed() {
  try {
    return localStorage.getItem(welcomedKey) !== null;
  } catch {
    return true;
  }
}
function markWelcomed() {
  try {
    localStorage.setItem(welcomedKey, String(Date.now()));
  } catch {
    /* Without storage the card closes for this page only. */
  }
  window.dispatchEvent(new Event(welcomedEvent));
}

export function AppWelcome() {
  const app = useAppMode();
  const done = useSyncExternalStore(
    (update) => {
      window.addEventListener(welcomedEvent, update);
      return () => window.removeEventListener(welcomedEvent, update);
    },
    welcomed,
    () => true,
  );
  const { feed } = useSummary();
  const phone = usePhoneState(feed);
  const { busy, error, run } = useEnableAlerts();
  const [enabled, setEnabled] = useState(false);
  // Already receiving notifications (for example, turned on in the browser):
  // nothing to ask.
  const alreadyOn = app && !done && phone === "on" && !enabled;
  useEffect(() => {
    if (alreadyOn) markWelcomed();
  }, [alreadyOn]);

  if (!app || (done && !enabled) || phone === "checking" || alreadyOn)
    return null;
  const offer = phone === "off";

  function close() {
    if (!enabled) dismissInvite();
    markWelcomed();
    setEnabled(false);
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="app-welcome-overlay" />
        <Dialog.Content
          className="app-welcome"
          aria-describedby="app-welcome-text"
        >
          <svg
            className="app-welcome-mark"
            viewBox="36 51 184 150"
            aria-hidden="true"
            focusable="false"
          >
            <path fill={brandGreen} d={archPath} />
            <path fill={brandRed} d={keystonePath} />
          </svg>
          <Dialog.Title>Welcome to Wassa East Project Tracker</Dialog.Title>
          <p id="app-welcome-text">
            Follow projects and news across Wassa East Constituency: what is
            being built, where, and how far along it is.
          </p>
          {enabled ? (
            <p role="status" className="app-welcome-note">
              Notifications are on. You can change what you receive in More ›
              Notification settings.
            </p>
          ) : (
            offer && (
              <div className="app-welcome-note">
                <BellRing aria-hidden="true" />
                <p>
                  Get a notification when projects are added or updated and when
                  news is published. You can turn this off at any time.
                </p>
              </div>
            )
          )}
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <div className="app-welcome-actions">
            {offer && !enabled && feed && (
              <Button
                disabled={busy}
                onClick={async () => {
                  if (await run(() => enablePhoneAlerts(feed)))
                    setEnabled(true);
                }}
              >
                {busy ? "Turning on…" : "Turn on notifications"}
              </Button>
            )}
            <Button
              variant={offer && !enabled ? "outline" : "default"}
              disabled={busy}
              onClick={close}
            >
              {offer && !enabled ? "Not now" : "Get started"}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
