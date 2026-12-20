"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
export type Product = {
  _id?: string;
  id?: string;
  name: string;
  description: string;
  image: string;
  price: number;
  discountPrice?: number | null;
  effectivePrice?: number;
  discountPercent?: number;
  unit: string;
  stock: number;
  availability?: "in_stock" | "low_stock" | "out_of_stock";
  category: { id?: string; name: string; slug?: string };
  store: { id: string; name: string };
};
export function formatBDT(amount: number) {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}
export function ProductCard({
  product,
  guestRedirect = "/shop",
}: {
  product: Product;
  guestRedirect?: string;
}) {
  const { user } = useAuth();
  const { add } = useCart();
  const router = useRouter();
  const id = product._id ?? product.id ?? "";
  const out = product.stock <= 0;
  const discount =
    product.discountPrice != null && product.discountPrice < product.price;
  const addProduct = async () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(guestRedirect)}`);
      return;
    }
    if (user.role !== "customer") {
      return;
    }
    await add(id);
  };
  return (
    <article className="flex h-full flex-col rounded-lg border border-light-outline-variant bg-white p-4 transition-all duration-200 hover:-translate-y-1 hover:border-light-primary">
      <Link href={`/shop/${id}`} className="block">
        <div className="aspect-[4/3] overflow-hidden rounded-md bg-light-surface-container">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2 py-1 text-label-md ${out ? "bg-light-surface-container text-light-on-surface-variant" : product.stock <= 10 ? "bg-tangerine-tint text-on-tangerine-tint" : "bg-botanical-tint text-on-botanical-tint"}`}
        >
          {out
            ? "Out of Stock"
            : product.stock <= 10
              ? "Low Stock"
              : "In Stock"}
        </span>
        {discount && (
          <span className="rounded-full bg-tangerine-tint px-2 py-1 text-label-md text-on-tangerine-tint">
            {product.discountPercent ??
              Math.round(
                (1 - (product.discountPrice as number) / product.price) * 100,
              )}
            % OFF
          </span>
        )}
      </div>
      <p className="mt-2 text-label-md text-light-on-surface-variant">
        {product.category.name}
      </p>
      <Link href={`/shop/${id}`} className="mt-1 line-clamp-2 text-title-lg">
        {product.name}
      </Link>
      <p className="mt-1 text-label-md text-light-on-surface-variant">
        {product.store.name}
      </p>
      <div className="mt-3 flex items-baseline gap-2 tabular-nums">
        <span className="text-title-lg">
          {formatBDT(product.discountPrice ?? product.price)}
        </span>
        {discount && (
          <del className="text-body-md text-light-on-surface-variant">
            {formatBDT(product.price)}
          </del>
        )}
        <span className="text-body-md text-light-on-surface-variant">
          / {product.unit}
        </span>
      </div>
      <div className="mt-auto flex gap-2 pt-4">
        <button
          onClick={() => void addProduct()}
          disabled={out}
          className="flex-1 rounded-full bg-light-primary px-3 py-2 text-label-md text-white transition-transform hover:-translate-y-0.5 hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-40"
        >
          {out ? "Sold Out" : "Add to Cart"}
        </button>
        <Link
          href={`/shop/${id}`}
          className="inline-flex items-center justify-center rounded-full border border-light-outline-variant px-3 py-2 text-label-md transition-transform hover:-translate-y-0.5 hover:border-light-primary hover:bg-botanical-tint"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
export function ProductGrid({
  products,
  className = "grid-cols-1 items-stretch gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3",
  guestRedirect = "/shop",
}: {
  products: Product[];
  className?: string;
  guestRedirect?: string;
}) {
  return (
    <div className={`grid ${className}`}>
      {products.map((p, i) => (
        <ProductCard
          key={p._id ?? p.id ?? i}
          product={p}
          guestRedirect={guestRedirect}
        />
      ))}
    </div>
  );
}
export function ProductSkeletons({ count = 8 }: { count?: number }) {
  return (
    <div
      aria-label="Loading products"
      className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-lg border border-light-outline-variant bg-white p-4"
        >
          <div className="aspect-[4/3] rounded-md bg-light-surface-container" />
          <div className="mt-4 h-5 w-24 rounded bg-light-surface-container" />
          <div className="mt-3 h-6 w-3/4 rounded bg-light-surface-container" />
          <div className="mt-5 h-10 rounded-full bg-light-surface-container" />
        </div>
      ))}
    </div>
  );
}
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-xl border border-light-outline-variant bg-white p-8 text-center md:p-12">
      <span className="grid size-14 place-items-center rounded-full bg-botanical-tint text-light-primary">
        <span className="material-symbols-outlined text-2xl">eco</span>
      </span>
      <h2 className="font-headline text-headline-md">{title}</h2>
      <p className="text-body-md text-light-on-surface-variant">
        {description}
      </p>
      {action}
    </div>
  );
}
export function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase().replaceAll(" ", "_");
  const styles: Record<string, string> = {
    in_stock: "bg-botanical-tint text-on-botanical-tint",
    low_stock: "bg-tangerine-tint text-on-tangerine-tint",
    out_of_stock: "bg-light-surface-container text-light-on-surface-variant",
    paid: "bg-botanical-tint text-on-botanical-tint",
    unpaid: "bg-tangerine-tint text-on-tangerine-tint",
    pending: "bg-tangerine-tint text-on-tangerine-tint",
    delivered: "bg-botanical-tint text-on-botanical-tint",
    cancelled: "bg-light-surface-container text-light-on-surface-variant",
    out_for_delivery: "bg-vivid-lime text-on-vivid-lime",
  };
  const label = status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
  return (
    <span
      className={`inline-flex rounded-full px-2 py-1 text-label-md ${styles[key] ?? "border border-botanical-tint bg-botanical-tint text-on-botanical-tint"}`}
    >
      {label}
    </span>
  );
}
