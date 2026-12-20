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
    containerRef.current.replaceChildren();
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: handleCredential,
    });
    window.google.accounts.id.renderButton(containerRef.current, {
      theme: "outline",
      size: "large",
      shape: "pill",
      text: "continue_with",
      width: 320,
      logo_alignment: "left",
    });
  }, [handleCredential, scriptReady]);

  if (!clientId) return null;
  return (
    <div className="space-y-2" aria-busy={busy}>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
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
