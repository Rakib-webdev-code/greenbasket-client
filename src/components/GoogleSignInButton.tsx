"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import toast from "react-hot-toast";
import { useAuth, type User } from "@/lib/auth";

type AccountRole = "customer" | "manager";
type CredentialResponse = { credential: string };
type GoogleResponse = {
  success?: boolean;
  message?: string;
  data?: { user?: User };
};

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: CredentialResponse) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme: "outline";
              size: "large";
              shape: "pill";
              text: "continue_with";
              width: number;
              logo_alignment: "left";
            },
          ) => void;
        };
      };
    };
  }
}

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
// The page origin must be listed under Authorized JavaScript origins in the Google Cloud OAuth client.

export default function GoogleSignInButton({
  role,
  onSuccess,
}: {
  role: AccountRole;
  onSuccess: (user?: User) => void;
}) {
  const [scriptReady, setScriptReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const { refresh } = useAuth();

  const handleCredential = useCallback(
    (response: CredentialResponse) => {
      if (!response.credential || busy) return;
      setBusy(true);
      void (async () => {
        try {
          const result = await fetch("/api/auth/google", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken: response.credential, role }),
          });
          const body = (await result.json()) as GoogleResponse;
          if (!result.ok || !body.success)
            throw new Error(
              body.message || "Google sign-in failed. Please try again.",
            );
          await refresh();
          toast.success("Signed in with Google");
          onSuccess(body.data?.user);
        } catch (error) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Google sign-in failed. Please try again.",
          );
        } finally {
          setBusy(false);
        }
      })();
    },
    [busy, onSuccess, refresh, role],
  );

  useEffect(() => {
    if (!scriptReady || !clientId || !containerRef.current || !window.google)
      return;
    const container = containerRef.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const render = () => {
      if (!container.isConnected) return;
      container.replaceChildren();
      if (!initialized.current) {
        window.google!.accounts.id.initialize({ client_id: clientId, callback: handleCredential });
        initialized.current = true;
      }
      window.google!.accounts.id.renderButton(container, { theme: "outline", size: "large", shape: "pill", text: "continue_with", width: Math.max(240, Math.floor(container.getBoundingClientRect().width)), logo_alignment: "left" });
    };
    render();
    const observer = new ResizeObserver(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(render, 150);
    });
    observer.observe(container);
    return () => { observer.disconnect(); if (timer) clearTimeout(timer); };
  }, [handleCredential, scriptReady]);

  const [scriptFailed, setScriptFailed] = useState(false);

  if (!clientId) return null;
  return (
    <div className="space-y-2" aria-busy={busy}>
      <div className="flex items-center gap-3 text-label-md text-light-on-surface-variant"><span className="h-px flex-1 bg-light-outline-variant" /><span>or</span><span className="h-px flex-1 bg-light-outline-variant" /></div>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
        onError={() => setScriptFailed(true)}
      />
      {scriptFailed && <p className="text-center text-label-md text-light-on-surface-variant">Google sign-in is currently unavailable</p>}
      <div
        ref={containerRef}
        className={`flex min-h-11 justify-center overflow-hidden ${busy ? "pointer-events-none opacity-50" : ""}`}
      />
      {busy && (
        <p
          role="status"
          className="text-center text-label-md text-light-on-surface-variant"
        >
          Signing in with Google…
        </p>
      )}
    </div>
  );
}
