"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ProductGrid,
  ProductSkeletons,
  EmptyState,
  type Product,
} from "@/components/CatalogUI";
type Category = { _id: string; name: string; slug: string };
type Store = { _id: string; name: string };
type ApiResult<T> = { data?: T; message?: string };
type Listing = {
  items: Product[];
  meta: { total: number; page: number; pages: number; limit: number };
};
function useUrlFilters() {
  const search = useSearchParams(),
    router = useRouter(),
    pathname = usePathname();
  const update = useCallback(
    (values: Record<string, string | undefined>) => {
      const p = new URLSearchParams(search.toString());
      for (const [key, value] of Object.entries(values)) {
        if (value) p.set(key, value);
        else p.delete(key);
      }
      if (
        values.page === undefined &&
        Object.keys(values).some((k) => k !== "page")
      )
        p.delete("page");
      const next = p.toString();
      router.replace(`${pathname}${next ? `?${next}` : ""}`, { scroll: false });
    },
    [search, router, pathname],
  );
  return { search, update };
}
export default function ShopPage() {
  const { search, update } = useUrlFilters();
  const query = search.toString();
  const q = search.get("q") ?? "",
    category = search.get("category") ?? "",
    store = search.get("store") ?? "",
    maxPrice = search.get("maxPrice") ?? "",
    inStock = search.get("inStock") === "true",
    sort = search.get("sort") ?? "newest",
    page = Number(search.get("page") ?? "1");
  const [draft, setDraft] = useState(q),
    [categories, setCategories] = useState<Category[]>([]),
    [stores, setStores] = useState<Store[]>([]),
    [listing, setListing] = useState<Listing | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [mobileFilters, setMobileFilters] = useState(false);
  useEffect(() => setDraft(q), [q]);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (draft !== q) update({ q: draft || undefined });
    }, 350);
    return () => clearTimeout(timer);
  }, [draft, q, update]);
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/categories").then(
        (r) => r.json() as Promise<ApiResult<{ items: Category[] }>>,
      ),
      fetch("/api/stores").then(
        (r) => r.json() as Promise<ApiResult<{ items: Store[] }>>,
      ),
    ])
      .then(([c, s]) => {
        if (active) {
          setCategories(c.data?.items ?? []);
          setStores(s.data?.items ?? []);
        }
      })
      .catch(() => {
        if (active)
          setError(
            "Filters could not be loaded. You can still browse products.",
          );
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const params = new URLSearchParams(query);
    params.set("limit", "12");
    fetch(`/api/products?${params}`)
      .then(async (response) => {
        const body = (await response.json()) as ApiResult<Listing>;
        if (!response.ok)
          throw new Error(body.message || "Products could not be loaded");
        return body.data;
      })
      .then((data) => {
        if (active)
          setListing(
            data ?? {
              items: [],
              meta: { total: 0, page: 1, pages: 0, limit: 12 },
            },
          );
      })
      .catch((e) => {
        if (active)
          setError(
            e instanceof Error ? e.message : "Products could not be loaded",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query]);
  const selected = useMemo(
    () =>
      categories.find((c) => c.slug === category || c._id === category)?.name,
    [categories, category],
  );
  const controls = (
    <>
      <div className="space-y-3">
        <label htmlFor="shop-search" className="text-label-lg">
          Search groceries
        </label>
        <input
          id="shop-search"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Search products…"
          className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md outline-none focus:border-light-primary"
        />
      </div>
      <div className="space-y-3">
        <p className="text-label-lg">Categories</p>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => update({ category: undefined })}
            className={`rounded-full px-3 py-2 text-label-md ${!category ? "bg-light-primary text-white" : "border border-light-outline-variant hover:bg-botanical-tint"}`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              onClick={() => update({ category: c.slug })}
              className={`rounded-full px-3 py-2 text-label-md ${category === c.slug || category === c._id ? "bg-light-primary text-white" : "border border-light-outline-variant hover:bg-botanical-tint"}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>
      <label className="block space-y-3">
        <span className="flex justify-between text-label-lg">
          <span>Maximum price</span>
          <span className="tabular-nums">
            {maxPrice ? `৳${Number(maxPrice).toLocaleString("en-US")}` : "Any"}
          </span>
        </span>
        <input
          type="range"
          min="0"
          max="5000"
          step="50"
          value={maxPrice || 5000}
          onChange={(e) =>
            update({
              maxPrice: e.target.value === "5000" ? undefined : e.target.value,
            })
          }
          className="w-full accent-light-primary"
        />
        <span className="flex justify-between text-label-md text-light-on-surface-variant">
          <span>৳0</span>
          <span>৳5,000+</span>
        </span>
      </label>
      <label className="flex cursor-pointer items-center justify-between gap-3 text-label-lg">
        <span>In stock only</span>
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) =>
            update({ inStock: e.target.checked ? "true" : undefined })
          }
          className="size-5 accent-light-primary"
        />
      </label>
      <label className="block space-y-2">
        <span className="text-label-lg">Store</span>
        <select
          value={store}
          onChange={(e) => update({ store: e.target.value || undefined })}
          className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md"
        >
          <option value="">All stores</option>
          {stores.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
    </>
  );
  return (
    <main className="mx-auto max-w-[1280px] px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-label-md uppercase tracking-widest text-light-secondary">
            GreenBasket Market
          </p>
          <h1 className="mt-2 font-headline text-headline-lg">
            Shop fresh groceries
          </h1>
          <p className="mt-2 text-body-md text-light-on-surface-variant">
            {selected
              ? `Browse ${selected.toLowerCase()} from trusted local stores.`
              : "Find your everyday favourites from trusted local stores."}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setMobileFilters(true)}
            className="rounded-full border border-light-outline-variant px-5 py-3 text-label-lg md:hidden"
          >
            Filters
          </button>
          <label className="flex items-center gap-2 text-label-md">
            <span>Sort by</span>
            <select
              value={sort}
              onChange={(e) =>
                update({
                  sort:
                    e.target.value === "newest" ? undefined : e.target.value,
                })
              }
              className="rounded-md border border-light-outline-variant bg-white px-3 py-3 text-body-md"
            >
              <option value="newest">Featured</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="discount">Biggest savings</option>
            </select>
          </label>
        </div>
      </div>
      <div className="grid gap-8 md:grid-cols-[240px_1fr]">
        <aside className="hidden h-fit space-y-6 rounded-lg border border-light-outline-variant bg-white p-5 md:block">
          {controls}
        </aside>
        <section className="min-w-0">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-center justify-between rounded-lg border border-light-error/30 bg-white p-4 text-body-md text-light-error"
            >
              <span>{error}</span>
              <button
                onClick={() => location.reload()}
                className="font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}
          {loading ? (
            <ProductSkeletons />
          ) : listing?.items.length ? (
            <>
              <div className="mb-4 flex justify-between text-body-md text-light-on-surface-variant">
                <span>
                  {listing.meta.total} products
                  {selected ? ` in ${selected}` : ""}
                </span>
                <span>
                  Page {listing.meta.page} of {Math.max(listing.meta.pages, 1)}
                </span>
              </div>
              <ProductGrid products={listing.items} />
              <nav
                aria-label="Product pages"
                className="mt-8 flex justify-center gap-3"
              >
                <button
                  disabled={page <= 1}
                  onClick={() => update({ page: String(page - 1) })}
                  className="rounded-full border border-light-outline-variant px-5 py-3 text-label-lg disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={!listing.meta.pages || page >= listing.meta.pages}
                  onClick={() => update({ page: String(page + 1) })}
                  className="rounded-full border border-light-outline-variant px-5 py-3 text-label-lg disabled:opacity-40"
                >
                  Next
                </button>
              </nav>
            </>
          ) : (
            <EmptyState
              title="No groceries found"
              description="Try a different search or clear one of the filters."
              action={
                <button
                  onClick={() => {
                    setDraft("");
                    update({
                      q: undefined,
                      category: undefined,
                      store: undefined,
                      maxPrice: undefined,
                      inStock: undefined,
                      page: undefined,
                    });
                  }}
                  className="rounded-full bg-light-primary px-6 py-3 text-label-lg text-white"
                >
                  Clear filters
                </button>
              }
            />
          )}
        </section>
      </div>
      {mobileFilters && (
        <div
          className="fixed inset-0 z-50 bg-black/40 md:hidden"
          role="presentation"
          onClick={() => setMobileFilters(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Shop filters"
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-0 bottom-0 max-h-[85vh] space-y-6 overflow-y-auto rounded-t-xl bg-light-surface p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md">Filters</h2>
              <button
                onClick={() => setMobileFilters(false)}
                aria-label="Close filters"
                className="grid size-10 place-items-center rounded-full hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {controls}
            <button
              onClick={() => setMobileFilters(false)}
              className="w-full rounded-full bg-light-primary px-6 py-4 text-label-lg text-white"
            >
              Show products
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
