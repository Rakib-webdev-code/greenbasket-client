"use client";
import Link from "next/link";
import { RouteGuard } from "@/components/SiteShell";
import { EmptyState, formatBDT } from "@/components/CatalogUI";
import { useCart } from "@/lib/cart";
function CartContents() {
  const { cart, loading, error, refresh, setQuantity, remove } = useCart();
  if (loading)
    return (
      <main className="mx-auto max-w-[1280px] animate-pulse px-4 py-10 md:px-8">
        <div className="h-10 w-64 rounded bg-light-surface-container" />
        <div className="mt-8 h-64 rounded-lg bg-light-surface-container" />
      </main>
    );
  if (error)
    return (
      <main className="mx-auto max-w-[1280px] px-4 py-12 md:px-8">
        <section
          role="alert"
          className="mx-auto max-w-lg rounded-xl border border-light-error/30 bg-white p-8 text-center"
        >
          <p className="text-body-md text-light-error">{error}</p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="mt-5 min-h-10 rounded-full bg-light-primary px-6 py-3 text-label-lg text-white"
          >
            Retry
          </button>
        </section>
      </main>
    );
  if (!cart.items.length)
    return (
      <main className="mx-auto max-w-[1280px] px-4 py-12 md:px-8 md:py-16">
        <EmptyState
          title="Your Cart is empty"
          description="Explore fresh groceries from trusted local stores and add your favourites."
          action={
            <Link
              href="/shop"
              className="rounded-full bg-light-primary px-6 py-4 text-label-lg text-white"
            >
              Browse the Shop
            </Link>
          }
        />
      </main>
    );
  const progress = Math.min(
    100,
    ((1500 - cart.freeDeliveryRemaining) / 1500) * 100,
  );
  return (
    <main className="mx-auto max-w-[1280px] px-4 py-8 md:px-8 md:py-12">
      <div className="mb-8">
        <p className="text-label-md uppercase tracking-wider text-light-secondary">
          Your market picks
        </p>
        <h1 className="mt-2 font-headline text-headline-lg">
          My Cart{" "}
          <span className="text-light-on-surface-variant">
            ({cart.totalQuantity})
          </span>
        </h1>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <section className="space-y-4">
          {cart.items.map((item) => (
            <article
              key={item.product.id}
              className="grid grid-cols-[88px_1fr] gap-4 rounded-lg border border-light-outline-variant bg-white p-4 sm:grid-cols-[112px_1fr_auto]"
            >
              <img
                src={item.product.image}
                alt={item.product.name}
                className="size-[88px] rounded-md object-cover sm:size-28"
              />
              <div className="min-w-0">
                <h2 className="line-clamp-2 text-title-lg">
                  {item.product.name}
                </h2>
                <p className="mt-1 text-body-md text-light-on-surface-variant">
                  {item.product.store.name}
                </p>
                <p className="mt-2 text-label-md">
                  {formatBDT(item.product.discountPrice ?? item.product.price)}{" "}
                  / {item.product.unit}
                </p>
                <div className="mt-3 flex items-center gap-1 rounded-full border border-light-outline-variant sm:hidden">
                  <button
                    aria-label={`Decrease ${item.product.name}`}
                    disabled={item.quantity <= 1}
                    onClick={() =>
                      void setQuantity(item.product.id, item.quantity - 1)
                    }
                    className="grid size-9 place-items-center disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined">remove</span>
                  </button>
                  <span className="min-w-6 text-center tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    aria-label={`Increase ${item.product.name}`}
                    disabled={item.quantity >= item.product.stock}
                    onClick={() =>
                      void setQuantity(item.product.id, item.quantity + 1)
                    }
                    className="grid size-9 place-items-center disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined">add</span>
                  </button>
                </div>
              </div>
              <div className="col-span-2 flex items-center justify-between sm:col-span-1 sm:flex-col sm:items-end sm:justify-between">
                <div className="hidden items-center gap-1 rounded-full border border-light-outline-variant sm:flex">
                  <button
                    aria-label={`Decrease ${item.product.name}`}
                    disabled={item.quantity <= 1}
                    onClick={() =>
                      void setQuantity(item.product.id, item.quantity - 1)
                    }
                    className="grid size-9 place-items-center disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined">remove</span>
                  </button>
                  <span className="min-w-6 text-center tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    aria-label={`Increase ${item.product.name}`}
                    disabled={item.quantity >= item.product.stock}
                    onClick={() =>
                      void setQuantity(item.product.id, item.quantity + 1)
                    }
                    className="grid size-9 place-items-center disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined">add</span>
                  </button>
                </div>
                <strong className="tabular-nums">
                  {formatBDT(item.lineTotal)}
                </strong>
                <button
                  onClick={() => void remove(item.product.id)}
                  className="text-label-md text-light-error underline"
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </section>
        <aside className="space-y-5 rounded-lg border border-light-outline-variant bg-white p-5">
          <h2 className="font-headline text-headline-md">Order summary</h2>
          <div className="space-y-3 text-body-md">
            <div className="flex justify-between">
              <span>Items ({cart.totalQuantity})</span>
              <span className="tabular-nums">{formatBDT(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Discount</span>
              <span className="tabular-nums text-on-botanical-tint">
                −{formatBDT(cart.discount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span className="tabular-nums">
                {cart.deliveryCharge ? formatBDT(cart.deliveryCharge) : "Free"}
              </span>
            </div>
            <div className="flex justify-between border-t border-light-outline-variant pt-3 text-title-lg">
              <span>Total</span>
              <span className="tabular-nums">{formatBDT(cart.total)}</span>
            </div>
          </div>
          <div className="space-y-2 rounded-md bg-light-surface-container-low p-3">
            <p className="text-label-md">
              {cart.freeDeliveryRemaining > 0
                ? `Add ${formatBDT(cart.freeDeliveryRemaining)} more for free delivery`
                : "Free delivery unlocked"}
            </p>
            <div
              role="progressbar"
              aria-label="Free delivery progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 overflow-hidden rounded-full bg-light-surface-container-high"
            >
              <div
                className="h-full rounded-full bg-light-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <Link
            href="/dashboard/customer/checkout"
            className="block w-full rounded-full bg-light-primary px-6 py-4 text-center text-label-lg text-white hover:bg-light-primary-container"
          >
            Proceed to Checkout
          </Link>
          <Link
            href="/shop"
            className="block text-center text-label-md text-light-primary underline"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}
export default function CartPage() {
  return (
    <RouteGuard roles={["customer"]}>
      <CartContents />
    </RouteGuard>
  );
}
