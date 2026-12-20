"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RouteGuard } from "@/components/SiteShell";
import {
  EmptyState,
  formatBDT,
  ProductGrid,
  type Product,
} from "@/components/CatalogUI";
import { useCart } from "@/lib/cart";
type Result<T> = { data?: T; message?: string };
function Details() {
  const params = useParams<{ id: string }>(),
    id = params.id;
  const [product, setProduct] = useState<Product | null>(null),
    [related, setRelated] = useState<Product[]>([]),
    [loading, setLoading] = useState(true),
    [failed, setFailed] = useState(false),
    [quantity, setQuantity] = useState(1);
  const { add } = useCart();
  const router = useRouter();
  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailed(false);
    fetch(`/api/products/${id}`, { credentials: "include" })
      .then(async (r) => {
        const b = (await r.json()) as Result<{ product: Product }>;
        if (!r.ok) throw new Error(b.message);
        return b.data?.product ?? null;
      })
      .then((p) => {
        if (!active) return;
        setProduct(p);
        if (p?.store.id)
          void fetch(
            `/api/products?store=${encodeURIComponent(p.store.id)}&limit=4`,
          )
            .then((r) => r.json() as Promise<Result<{ items: Product[] }>>)
            .then((b) => {
              if (active)
                setRelated(
                  (b.data?.items ?? [])
                    .filter((x) => (x._id ?? x.id) !== (p._id ?? p.id))
                    .slice(0, 4),
                );
            })
            .catch(() => {
              if (active) setRelated([]);
            });
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);
  if (loading)
    return (
      <main className="mx-auto max-w-[1280px] px-4 py-10 md:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-xl bg-light-surface-container" />
          <div className="space-y-5">
            <div className="h-8 w-2/3 animate-pulse rounded bg-light-surface-container" />
            <div className="h-24 animate-pulse rounded bg-light-surface-container" />
            <div className="h-12 animate-pulse rounded bg-light-surface-container" />
          </div>
        </div>
      </main>
    );
  if (failed || !product)
    return (
      <main className="mx-auto max-w-[1280px] px-4 py-16 md:px-8">
        <EmptyState
          title={failed ? "Product could not be loaded" : "Product not found"}
          description={
            failed
              ? "Check your connection and try loading this product again."
              : "This product may be unavailable or the link may have changed."
          }
          action={
            failed ? (
              <button
                onClick={() => location.reload()}
                className="min-h-10 rounded-full bg-light-primary px-6 py-3 text-label-lg text-white"
              >
                Retry
              </button>
            ) : (
              <Link
                href="/shop"
                className="min-h-10 rounded-full bg-light-primary px-6 py-3 text-label-lg text-white"
              >
                Back to Shop
              </Link>
            )
          }
        />
      </main>
    );
  const productId = product._id ?? product.id ?? id;
  const inStock = product.stock > 0;
  return (
    <main className="mx-auto max-w-[1280px] px-4 py-8 md:px-8 md:py-12">
      <nav className="mb-6 text-body-md text-light-on-surface-variant">
        <Link href="/shop" className="hover:text-light-primary">
          Shop
        </Link>
        <span className="mx-2">/</span>
        {product.category.name}
      </nav>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="overflow-hidden rounded-xl bg-light-surface-container">
          <img
            src={product.image}
            alt={product.name}
            className="aspect-square w-full object-cover"
          />
        </div>
        <section className="flex flex-col items-start gap-5">
          <span className="rounded-full bg-botanical-tint px-3 py-2 text-label-md text-on-botanical-tint">
            {product.category.name}
          </span>
          <h1 className="font-headline text-headline-lg">{product.name}</h1>
          <Link
            href={`/shop?store=${product.store.id}`}
            className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant px-4 py-2 text-label-md hover:bg-botanical-tint"
          >
            <span className="material-symbols-outlined">storefront</span>
            {product.store.name}
          </Link>
          <p className="text-body-lg text-light-on-surface-variant">
            {product.description}
          </p>
          <div className="flex items-baseline gap-3 tabular-nums">
            <strong className="font-headline text-headline-md">
              {formatBDT(product.discountPrice ?? product.price)}
            </strong>
            {product.discountPrice != null &&
              product.discountPrice < product.price && (
                <del className="text-body-lg text-light-on-surface-variant">
                  {formatBDT(product.price)}
                </del>
              )}
            <span className="text-body-md text-light-on-surface-variant">
              per {product.unit}
            </span>
          </div>
          <p
            className={`text-label-lg ${inStock ? "text-on-botanical-tint" : "text-light-error"}`}
          >
            {inStock
              ? product.stock <= 10
                ? `Only ${product.stock} left in stock`
                : "In stock"
              : "Out of stock"}
          </p>
          {inStock && (
            <div className="flex w-full flex-col gap-4 sm:flex-row">
              <div className="flex items-center justify-between rounded-full border border-light-outline-variant sm:w-40">
                <button
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((n) => Math.max(1, n - 1))}
                  className="grid size-12 place-items-center rounded-full disabled:opacity-40"
                >
                  <span className="material-symbols-outlined">remove</span>
                </button>
                <span className="tabular-nums">{quantity}</span>
                <button
                  aria-label="Increase quantity"
                  disabled={quantity >= product.stock}
                  onClick={() =>
                    setQuantity((n) => Math.min(product.stock, n + 1))
                  }
                  className="grid size-12 place-items-center rounded-full disabled:opacity-40"
                >
                  <span className="material-symbols-outlined">add</span>
                </button>
              </div>
              <button
                onClick={async () => {
                  const added = await add(productId, quantity);
                  if (added) router.push("/dashboard/customer/cart");
                }}
                className="flex-1 rounded-full bg-light-primary px-6 py-4 text-label-lg text-white hover:bg-light-primary-container"
              >
                Add to Cart
              </button>
            </div>
          )}
          <div className="grid w-full gap-4 rounded-lg bg-light-surface-container-low p-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-light-primary">
                local_shipping
              </span>
              <span className="text-body-md">
                Fresh delivery across Bangladesh
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-light-primary">
                verified_user
              </span>
              <span className="text-body-md">Secure checkout</span>
            </div>
          </div>
        </section>
      </div>
      {related.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="text-label-md uppercase tracking-wider text-light-secondary">
                From {product.store.name}
              </p>
              <h2 className="mt-2 font-headline text-headline-md">
                More from this store
              </h2>
            </div>
            <Link
              href={`/shop?store=${product.store.id}`}
              className="text-label-md text-light-primary underline"
            >
              View all
            </Link>
          </div>
          <ProductGrid products={related} />
        </section>
      )}
    </main>
  );
}
export default function ProductDetailsPage() {
  return (
    <RouteGuard>
      <Details />
    </RouteGuard>
  );
}
