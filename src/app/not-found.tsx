import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-[65vh] place-items-center px-4 py-12">
      <section className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-white p-8 text-center shadow-sm md:p-12">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-botanical-tint text-forest-green">
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-3xl"
          >
            explore_off
          </span>
        </span>
        <p className="mt-6 text-label-md uppercase tracking-wider text-light-secondary">
          404 · Page not found
        </p>
        <h1 className="mt-2 font-headline text-headline-lg">
          We can’t find that page
        </h1>
        <p className="mt-3 text-body-md text-light-on-surface-variant">
          The page may have moved, or the address may be mistyped.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-light-primary px-6 py-3 text-label-lg text-white hover:bg-light-primary-container"
        >
          Back to Home
        </Link>
      </section>
    </main>
  );
}
