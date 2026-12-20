"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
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
    <main className="grid min-h-[65vh] place-items-center px-4 py-12">
      <section className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-white p-8 text-center shadow-sm md:p-12">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-tangerine-tint text-on-tangerine-tint">
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-3xl"
          >
            error
          </span>
        </span>
        <p className="mt-6 text-label-md uppercase tracking-wider text-light-secondary">
          Something went wrong
        </p>
        <h1 className="mt-2 font-headline text-headline-lg">
          Let’s get you back on track
        </h1>
        <p className="mt-3 text-body-md text-light-on-surface-variant">
          This page had trouble loading. Please try again.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={reset}
            className="min-h-12 rounded-full bg-light-primary px-6 py-3 text-label-lg text-white hover:bg-light-primary-container"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-light-outline-variant px-6 py-3 text-label-lg hover:bg-botanical-tint"
          >
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
