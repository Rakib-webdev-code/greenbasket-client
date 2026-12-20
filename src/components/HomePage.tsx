"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { apiRequest } from "@/lib/api-client";
import {
  EmptyState,
  formatBDT,
  ProductGrid,
  ProductSkeletons,
  type Product,
} from "@/components/CatalogUI";

type Category = { _id: string; name: string; slug: string };
type Store = { _id: string; name: string };
type ResourceState<T> = {
  data: T;
  loading: boolean;
  error: string;
  reload: () => void;
};

function useHomeResource<T>(path: string, initial: T): ResourceState<T> {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    apiRequest<{ items: T }>(path)
      .then((result) => {
        if (active) setData(result.items);
      })
      .catch((reason: unknown) => {
        if (active)
          setError(
            reason instanceof Error
              ? reason.message
              : "This section could not be loaded.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [path, attempt]);
  return {
    data,
    loading,
    error,
    reload: () => setAttempt((value) => value + 1),
  };
}

function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  dark?: boolean;
}) {
  return (
    <div className="mb-7 max-w-2xl">
      <p
        className={`text-label-md uppercase tracking-[0.16em] ${dark ? "text-vivid-lime" : "text-light-secondary"}`}
      >
        {eyebrow}
      </p>
      <h2
        className={`mt-2 font-headline text-headline-lg max-md:text-headline-lg-mobile ${dark ? "text-white" : "text-light-on-surface"}`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-3 text-body-md ${dark ? "text-dark-on-surface-variant" : "text-light-on-surface-variant"}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

const categoryIcons: Record<string, string> = {
  vegetables: "nutrition",
  fruits: "nutrition",
  "dairy-eggs": "egg_alt",
  "meat-fish": "set_meal",
  bakery: "bakery_dining",
  beverages: "local_cafe",
  snacks: "cookie",
  staples: "rice_bowl",
  spices: "spa",
  household: "home",
};
const benefits = [
  {
    icon: "spa",
    title: "Fresh and Quality Products",
    text: "Choose groceries listed by trusted local stores.",
  },
  {
    icon: "sell",
    title: "Affordable Prices",
    text: "Browse current prices and offers before you order.",
  },
  {
    icon: "local_shipping",
    title: "Fast Home Delivery",
    text: "Get your selected groceries delivered to your door.",
  },
  {
    icon: "verified_user",
    title: "Secure Payment System",
    text: "Pay with Cash on Delivery or SSLCommerz.",
  },
];
const steps = [
  {
    icon: "shopping_basket",
    title: "Pick your groceries",
    text: "Browse categories and choose what your kitchen needs.",
  },
  {
    icon: "payments",
    title: "Order and pay securely",
    text: "Choose Cash on Delivery or pay through SSLCommerz.",
  },
  {
    icon: "door_front",
    title: "Delivered to your door",
    text: "Your order comes to the delivery address you provide.",
  },
];

const heroSlides = [
  {
    eyebrow: "Fresh from trusted local stores",
    title: "A little more green in every day.",
    description:
      "Bring crisp vegetables and everyday favourites home with ease.",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1400&q=85",
    alt: "A fresh assortment of leafy vegetables",
    href: "/shop",
    action: "Shop Now",
  },
  {
    eyebrow: "Bright, ripe and in season",
    title: "Good days begin with good fruit.",
    description: "Find seasonal fruit for breakfast, lunchboxes and sharing.",
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1400&q=85",
    alt: "Colourful fresh seasonal fruit",
    href: "/shop?category=fruits",
    action: "Shop Now",
  },
  {
    eyebrow: "Make the most of the weekend",
    title: "A market trip, made simple.",
    description: "Explore this week’s special offers from GreenBasket stores.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=85",
    alt: "Fresh produce at a local market",
    href: "#offers",
    action: "Shop Now",
  },
];

function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = heroSlides[active];
  const move = (step: number) =>
    setActive(
      (current) => (current + step + heroSlides.length) % heroSlides.length,
    );

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => move(1), 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section
      aria-label="GreenBasket highlights"
      className="relative isolate overflow-hidden rounded-xl bg-forest-green text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setPaused(false);
      }}
    >
      <div className="grid min-h-[500px] md:min-h-[540px] md:grid-cols-2">
        <div className="relative z-10 flex flex-col items-start justify-center p-6 sm:p-10 md:p-12 lg:p-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="max-w-xl"
            >
              <span className="inline-flex rounded-full bg-vivid-lime px-4 py-2 text-label-md text-on-vivid-lime">
                {slide.eyebrow}
              </span>
              <h1 className="mt-6 font-headline text-display-lg text-balance max-md:text-display-lg-mobile">
                {slide.title}
              </h1>
              <p className="mt-5 max-w-md text-body-lg text-dark-on-surface-variant">
                {slide.description}
              </p>
              <Link
                href={slide.href}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-vivid-lime px-6 py-4 text-label-lg text-on-vivid-lime transition-transform duration-200 hover:-translate-y-0.5 hover:brightness-95"
              >
                {slide.action}
                <span className="material-symbols-outlined" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </motion.div>
          </AnimatePresence>

          <div className="mt-10 flex items-center gap-4">
            <div className="flex gap-2" aria-label="Choose a slide">
              {heroSlides.map((item, index) => (
                <button
                  key={item.eyebrow}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Show slide ${index + 1}`}
                  aria-current={active === index ? "true" : undefined}
                  className={`h-2.5 rounded-full transition-all ${active === index ? "w-8 bg-vivid-lime" : "w-2.5 bg-white/45 hover:bg-white/75"}`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Previous slide"
                className="grid size-10 place-items-center rounded-full border border-white/35 transition-colors hover:bg-white/10"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  arrow_back
                </span>
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Next slide"
                className="grid size-10 place-items-center rounded-full border border-white/35 transition-colors hover:bg-white/10"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="relative min-h-64 md:min-h-full">
          <AnimatePresence mode="wait">
            <motion.img
              key={slide.image}
              src={slide.image}
              alt={slide.alt}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-r from-forest-green via-forest-green/15 to-transparent md:bg-gradient-to-l md:from-transparent md:via-transparent md:to-forest-green/10" />
          <div className="absolute bottom-5 left-5 inline-flex items-center gap-3 rounded-xl border border-white/25 bg-white/15 px-4 py-3 text-white shadow-lg backdrop-blur-md md:bottom-8 md:left-8">
            <span className="grid size-10 place-items-center rounded-full bg-vivid-lime text-on-vivid-lime">
              <span className="material-symbols-outlined" aria-hidden="true">
                local_shipping
              </span>
            </span>
            <span>
              <span className="block text-label-lg">Fast home delivery</span>
              <span className="block text-label-md text-white/75">
                From your local stores
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const categories = useHomeResource<Category[]>("/categories", []);
  const stores = useHomeResource<Store[]>("/stores", []);
  const featured = useHomeResource<Product[]>("/products/featured", []);
  const offers = useHomeResource<Product[]>("/products/offers", []);
  return (
    <main className="mx-auto max-w-[1280px] space-y-16 px-4 py-6 md:space-y-24 md:px-8 md:py-10">
      <HeroSlider />
      <Reveal>
        <SectionHeading
          eyebrow="A good place to start"
          title="Browse by category"
          description="Find the ingredients and essentials you need for the week."
        />
        {categories.loading ? (
          <div
            className="flex gap-3 overflow-hidden"
            aria-label="Loading categories"
          >
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="h-12 w-36 shrink-0 animate-pulse rounded-full bg-light-surface-container"
              />
            ))}
          </div>
        ) : categories.error ? (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 text-body-md text-light-error"
          >
            <span>{categories.error}</span>
            <button
              onClick={categories.reload}
              className="rounded-full border border-light-outline-variant px-4 py-2 text-label-md text-light-primary"
            >
              Retry
            </button>
          </div>
        ) : categories.data.length ? (
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {categories.data.map((category) => (
              <Link
                key={category._id}
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-light-outline-variant bg-white px-4 py-3 text-label-lg transition-colors hover:bg-botanical-tint"
              >
                <span
                  className="material-symbols-outlined text-light-secondary"
                  aria-hidden="true"
                >
                  {categoryIcons[category.slug] ?? "category"}
                </span>
                {category.name}
                <span
                  className="material-symbols-outlined text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  arrow_outward
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-body-md text-light-on-surface-variant">
            Categories will appear here when the market is ready.
          </p>
        )}
      </Reveal>
      <Reveal>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Picked for your table"
            title="Featured groceries"
            description="Everyday favourites from the GreenBasket market."
          />
          <Link
            href="/shop"
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-light-outline-variant px-5 py-3 text-label-lg transition-transform hover:-translate-y-0.5 hover:bg-botanical-tint"
          >
            Explore all{" "}
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
        {featured.loading ? (
          <ProductSkeletons count={8} />
        ) : featured.error ? (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 rounded-lg border border-light-error/30 bg-white p-5 text-body-md text-light-error"
          >
            <span>{featured.error}</span>
            <button
              onClick={featured.reload}
              className="rounded-full border border-light-outline-variant px-4 py-2 text-label-md text-light-primary"
            >
              Retry
            </button>
          </div>
        ) : featured.data.length ? (
          <ProductGrid
            products={featured.data.slice(0, 8)}
            className="grid-cols-1 items-stretch gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            guestRedirect="/"
          />
        ) : (
          <EmptyState
            title="The market is getting ready"
            description="Featured groceries will appear here as soon as stores add them."
            action={
              <Link
                href="/shop"
                className="rounded-full bg-light-primary px-6 py-3 text-label-lg text-white"
              >
                Browse the shop
              </Link>
            }
          />
        )}
      </Reveal>
      <Reveal className="-mx-4 rounded-xl bg-forest-green px-4 py-10 text-white sm:-mx-8 sm:px-8 md:py-14">
        <div id="offers" className="mx-auto max-w-[1280px]">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="A little extra value"
              title="Special offers"
              description="A fresh look at current offers from GreenBasket stores."
              dark
            />
            <Link
              href="/shop?sort=discount"
              className="mb-7 inline-flex items-center gap-2 rounded-full bg-vivid-lime px-5 py-3 text-label-lg text-on-vivid-lime transition-transform hover:-translate-y-0.5"
            >
              See all offers{" "}
              <span className="material-symbols-outlined" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>
          {offers.loading ? (
            <div
              aria-label="Loading offers"
              className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4"
            >
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-lg border border-dark-outline-variant bg-light-primary-container p-4"
                >
                  <div className="aspect-[4/3] rounded-md bg-dark-outline-variant" />
                  <div className="mt-4 h-5 w-2/3 rounded bg-dark-outline-variant" />
                  <div className="mt-4 h-6 w-1/2 rounded bg-dark-outline-variant" />
                  <div className="mt-5 h-10 rounded-full bg-dark-outline-variant" />
                </div>
              ))}
            </div>
          ) : offers.error ? (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-3 rounded-lg border border-dark-outline-variant bg-light-primary-container p-5 text-body-md text-white"
            >
              <span>{offers.error}</span>
              <button
                onClick={offers.reload}
                className="rounded-full border border-white/40 px-4 py-2 text-label-md text-white"
              >
                Retry
              </button>
            </div>
          ) : offers.data.length ? (
            <div className="grid grid-cols-1 items-stretch gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
              {offers.data.slice(0, 8).map((product) => {
                const id = product._id ?? product.id ?? "";
                const discount =
                  product.discountPercent ??
                  (product.discountPrice
                    ? Math.round(
                        (1 - product.discountPrice / product.price) * 100,
                      )
                    : 0);
                return (
                  <article
                    key={id}
                    className="flex h-full flex-col rounded-lg border border-dark-outline-variant bg-light-primary-container p-4 transition-transform duration-200 hover:-translate-y-1"
                  >
                    <Link
                      href={`/shop/${id}`}
                      className="relative block overflow-hidden rounded-md"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-tangerine px-3 py-1 text-label-md text-on-tangerine">
                        {discount}% OFF
                      </span>
                    </Link>
                    <h3 className="mt-4 line-clamp-2 min-h-12 text-title-lg text-white">
                      {product.name}
                    </h3>
                    <div className="mt-3 flex items-baseline gap-2 tabular-nums">
                      <span className="text-title-lg text-vivid-lime">
                        {formatBDT(product.discountPrice ?? product.price)}
                      </span>
                      <del className="text-body-md text-dark-on-surface-variant">
                        {formatBDT(product.price)}
                      </del>
                      <span className="text-label-md text-dark-on-surface-variant">
                        / {product.unit}
                      </span>
                    </div>
                    <Link
                      href={`/shop/${id}`}
                      className="mt-auto inline-flex min-h-11 items-center justify-center rounded-full bg-vivid-lime px-5 py-3 text-label-lg text-on-vivid-lime transition-transform hover:-translate-y-0.5"
                    >
                      Shop Now
                    </Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="rounded-lg border border-dark-outline-variant bg-light-primary-container p-6 text-body-md text-dark-on-surface-variant">
              There are no special offers right now. Check back for current
              store offers.
            </p>
          )}
        </div>
      </Reveal>
      <Reveal>
        <SectionHeading
          eyebrow="The GreenBasket way"
          title="Good food, made simpler"
          description="A thoughtful grocery run, from the first pick to your doorstep."
        />
        <div className="grid grid-cols-1 items-stretch gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <article
              key={benefit.title}
              className="h-full rounded-lg border border-light-outline-variant bg-white p-5 transition-transform duration-200 hover:-translate-y-1"
            >
              <span className="grid size-12 place-items-center rounded-full bg-botanical-tint text-light-primary">
                <span
                  className="material-symbols-outlined text-2xl"
                  aria-hidden="true"
                >
                  {benefit.icon}
                </span>
              </span>
              <h3 className="mt-5 text-title-lg">{benefit.title}</h3>
              <p className="mt-2 text-body-md text-light-on-surface-variant">
                {benefit.text}
              </p>
            </article>
          ))}
        </div>
      </Reveal>
      <Reveal>
        <div className="grid gap-8 rounded-xl bg-light-surface-container-low p-6 sm:p-8 md:grid-cols-[0.8fr_1.2fr] md:items-center md:p-12">
          <div>
            <p className="text-label-md uppercase tracking-[0.16em] text-light-secondary">
              From browse to doorstep
            </p>
            <h2 className="mt-2 font-headline text-headline-lg max-md:text-headline-lg-mobile">
              How it works
            </h2>
            <p className="mt-3 max-w-md text-body-md text-light-on-surface-variant">
              A few simple steps bring your groceries together.
            </p>
          </div>
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="h-full rounded-lg border border-light-outline-variant bg-white p-5"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-forest-green text-vivid-lime">
                  <span
                    className="material-symbols-outlined"
                    aria-hidden="true"
                  >
                    {step.icon}
                  </span>
                </span>
                <p className="mt-4 text-label-md uppercase tracking-wide text-light-secondary">
                  Step {index + 1}
                </p>
                <h3 className="mt-1 text-title-lg">{step.title}</h3>
                <p className="mt-2 text-body-md text-light-on-surface-variant">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
      <Reveal>
        <section className="overflow-hidden rounded-xl bg-forest-green px-6 py-10 text-center text-white sm:px-10 md:py-14">
          <span
            className="material-symbols-outlined text-4xl text-vivid-lime"
            aria-hidden="true"
          >
            eco
          </span>
          <h2 className="mx-auto mt-3 max-w-2xl font-headline text-headline-lg max-md:text-headline-lg-mobile">
            Make your weekly shop feel a little easier.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-body-md text-dark-on-surface-variant">
            Explore groceries from local stores and put together a basket that
            suits your home.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-vivid-lime px-6 py-4 text-label-lg text-on-vivid-lime transition-transform hover:-translate-y-0.5"
          >
            Shop groceries{" "}
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </section>
      </Reveal>
      {stores.loading && (
        <Reveal>
          <div
            aria-label="Loading stores"
            className="flex gap-3 overflow-hidden border-t border-light-outline-variant pt-8"
          >
            {Array.from({ length: 4 }, (_, i) => (
              <div
                key={i}
                className="h-12 w-40 shrink-0 animate-pulse rounded-full bg-light-surface-container"
              />
            ))}
          </div>
        </Reveal>
      )}
      {stores.error && (
        <Reveal>
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 border-t border-light-outline-variant pt-8 text-body-md text-light-error"
          >
            <span>{stores.error}</span>
            <button
              onClick={stores.reload}
              className="rounded-full border border-light-outline-variant px-4 py-2 text-label-md text-light-primary"
            >
              Retry stores
            </button>
          </div>
        </Reveal>
      )}
      {!stores.loading && !stores.error && stores.data.length > 0 && (
        <Reveal>
          <div className="flex flex-col gap-5 border-t border-light-outline-variant pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-label-md uppercase tracking-[0.16em] text-light-secondary">
                Shop local
              </p>
              <h2 className="mt-1 font-headline text-headline-md">
                Stores on GreenBasket
              </h2>
            </div>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:justify-end sm:overflow-visible sm:px-0">
              {stores.data.slice(0, 6).map((store) => (
                <Link
                  key={store._id}
                  href={`/shop?store=${encodeURIComponent(store._id)}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-light-outline-variant bg-white px-4 py-3 text-label-md transition-colors hover:bg-botanical-tint"
                >
                  <span
                    className="material-symbols-outlined text-light-secondary"
                    aria-hidden="true"
                  >
                    storefront
                  </span>
                  {store.name}
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      )}
      {!stores.loading && !stores.error && stores.data.length === 0 && (
        <Reveal>
          <div className="border-t border-light-outline-variant pt-8 text-center">
            <h2 className="font-headline text-headline-md">
              Local stores are joining GreenBasket
            </h2>
            <p className="mt-2 text-body-md text-light-on-surface-variant">
              Check back soon to discover nearby grocery stores.
            </p>
          </div>
        </Reveal>
      )}
    </main>
  );
}
