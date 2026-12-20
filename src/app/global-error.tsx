"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FCFCF9] font-sans text-[#1A1C1B]">
        <main className="grid min-h-screen place-items-center px-4 py-12">
          <section className="w-full max-w-lg rounded-xl border border-[#DCE4DE] bg-white p-8 text-center shadow-sm md:p-12">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#FFEDE3] text-[#4D2600]">
              <span aria-hidden="true" className="text-3xl">
                !
              </span>
            </span>
            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#3B6756]">
              GreenBasket
            </p>
            <h1 className="mt-2 text-3xl font-bold">Something went wrong</h1>
            <p className="mt-3 text-sm text-[#454745]">
              We couldn’t load the page. Please try again.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                onClick={reset}
                className="min-h-12 rounded-full bg-[#0F3D2E] px-6 py-3 text-sm font-semibold text-white"
              >
                Try again
              </button>
              <Link
                href="/"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#DCE4DE] px-6 py-3 text-sm font-semibold"
              >
                Back to Home
              </Link>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
