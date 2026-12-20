"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { formatBDT } from "@/components/CatalogUI";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth";
import { useCart, type CartItem } from "@/lib/cart";

const deliverySchema = z.object({
  name: z.string().trim().min(1, "Enter the recipient name").max(120),
  phone: z
    .string()
    .trim()
    .min(10, "Enter a valid contact number")
    .max(30)
    .refine(
      (value) => (value.match(/\d/g)?.length ?? 0) >= 10,
      "Enter at least 10 digits",
    ),
  address: z.string().trim().min(1, "Enter a delivery address").max(1000),
  paymentMethod: z.enum(["cod", "sslcommerz"]),
});
type CheckoutValues = z.infer<typeof deliverySchema>;
type CheckoutResult = {
  gatewayUrl?: string;
  tranId?: string;
  orders?: Array<{ orderNo: string }>;
  transaction?: { tranId: string; amount: number; orderNos?: string[] };
};
type StoreGroup = {
  id: string;
  name: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
};

function CheckoutSkeleton() {
  return (
    <div
      aria-label="Loading checkout"
      className="mx-auto grid max-w-[1280px] animate-pulse grid-cols-1 gap-6 px-4 py-8 lg:grid-cols-[1fr_360px] md:px-8"
    >
      <div className="h-[540px] rounded-lg bg-light-surface-container" />
      <div className="h-[420px] rounded-lg bg-light-surface-container" />
    </div>
  );
}

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, loading: cartLoading, refresh } = useCart();
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{
    orderNos: string[];
    tranId: string;
  } | null>(null);
  const submitLock = useRef(false);
  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(deliverySchema),
    defaultValues: { name: "", phone: "", address: "", paymentMethod: "cod" },
  });
  const paymentMethod = watch("paymentMethod");

  useEffect(() => {
    if (user?.name && !getValues("name")) setValue("name", user.name);
  }, [getValues, setValue, user?.name]);

  const groups = useMemo(() => {
    const byStore = new Map<string, StoreGroup>();
    for (const item of cart.items) {
      const storeId = item.product.store.id;
      const group = byStore.get(storeId) ?? {
        id: storeId,
        name: item.product.store.name,
        items: [],
        subtotal: 0,
        discount: 0,
        total: 0,
      };
      group.items.push(item);
      group.subtotal += item.product.price * item.quantity;
      group.discount +=
        (item.product.price -
          (item.product.discountPrice ?? item.product.price)) *
        item.quantity;
      group.total += item.lineTotal;
      byStore.set(storeId, group);
    }
    return Array.from(byStore.values());
  }, [cart.items]);

  const redirectEmptyCart = useCallback(() => {
    if (!cartLoading && cart.items.length === 0 && !success)
      router.replace("/dashboard/customer/cart");
  }, [cart.items.length, cartLoading, router, success]);
  useEffect(() => {
    redirectEmptyCart();
  }, [redirectEmptyCart]);

  const placeOrder = async (values: CheckoutValues) => {
    if (submitLock.current) return;
    submitLock.current = true;
    setSubmitting(true);
    try {
      const result = await apiRequest<CheckoutResult>("/checkout", {
        method: "POST",
        body: JSON.stringify(values),
      });
      if (values.paymentMethod === "sslcommerz") {
        if (!result.gatewayUrl)
          throw new Error("Payment gateway did not return a redirect URL");
        window.location.href = result.gatewayUrl;
        return;
      }
      const orderNos =
        result.orders?.map((order) => order.orderNo) ??
        result.transaction?.orderNos ??
        [];
      const tranId = result.transaction?.tranId ?? "";
      setSuccess({ orderNos, tranId });
      toast.success("Your order has been placed");
      await refresh();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Could not place your order",
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  if (cartLoading) return <CheckoutSkeleton />;
  if (cart.items.length === 0 && !success) return <CheckoutSkeleton />;
  if (success)
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-[1280px] items-center justify-center px-4 py-12 md:px-8">
        <section className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-white p-7 text-center shadow-sm md:p-10">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-botanical-tint text-on-botanical-tint">
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-3xl"
            >
              check_circle
            </span>
          </span>
          <span className="mt-5 inline-flex rounded-full bg-botanical-tint px-4 py-2 text-label-md text-on-botanical-tint">
            Order placed
          </span>
          <h1 className="mt-3 font-headline text-headline-lg">
            Thank you for your order
          </h1>
          <p className="mt-2 text-body-md text-light-on-surface-variant">
            Your Cash on Delivery order is on its way to the store team.
          </p>
          <div className="mt-6 space-y-3 rounded-lg border border-light-outline-variant bg-light-surface p-4 text-left">
            {success.orderNos.length > 0 && (
              <div>
                <p className="text-label-md text-light-on-surface-variant">
                  Order number{success.orderNos.length === 1 ? "" : "s"}
                </p>
                <p className="mt-1 break-words font-mono text-body-md">
                  {success.orderNos.join(", ")}
                </p>
              </div>
            )}
            {success.tranId && (
              <div className="border-t border-light-outline-variant pt-3">
                <p className="text-label-md text-light-on-surface-variant">
                  Transaction reference
                </p>
                <p className="mt-1 break-all font-mono text-body-md">
                  {success.tranId}
                </p>
              </div>
            )}
          </div>
          <Link
            href="/dashboard/customer/orders"
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-light-primary px-6 text-label-lg text-white hover:bg-light-primary-container"
          >
            View My Orders
          </Link>
        </section>
      </main>
    );

  const continueToPayment = async () => {
    const valid = await trigger(["name", "phone", "address"]);
    if (valid) setStep(2);
  };

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 md:gap-8 md:px-8 md:py-8">
      <div>
        <p className="text-label-md uppercase text-light-on-surface-variant">
          Almost there
        </p>
        <h1 className="mt-1 font-headline text-headline-lg">Checkout</h1>
      </div>
      <nav
        aria-label="Checkout steps"
        className="flex items-center gap-3 rounded-lg border border-light-outline-variant bg-white p-4 sm:gap-5"
      >
        <span
          className={`grid size-9 place-items-center rounded-full text-label-lg ${step === 1 ? "bg-vivid-lime text-on-vivid-lime" : "bg-botanical-tint text-on-botanical-tint"}`}
        >
          1
        </span>
        <span
          className={`text-label-lg ${step === 1 ? "text-light-on-surface" : "text-light-on-surface-variant"}`}
        >
          Delivery
        </span>
        <span className="h-px flex-1 bg-light-outline-variant" />
        <span
          className={`grid size-9 place-items-center rounded-full text-label-lg ${step === 2 ? "bg-vivid-lime text-on-vivid-lime" : "bg-light-surface-container text-light-on-surface-variant"}`}
        >
          2
        </span>
        <span
          className={`text-label-lg ${step === 2 ? "text-light-on-surface" : "text-light-on-surface-variant"}`}
        >
          Payment
        </span>
      </nav>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit(placeOrder)} className="space-y-6">
          {step === 1 ? (
            <section className="rounded-lg border border-light-outline-variant bg-white p-5 md:p-7">
              <h2 className="font-headline text-headline-md">
                Delivery Address
              </h2>
              <p className="mt-1 text-body-md text-light-on-surface-variant">
                Where should we deliver your groceries?
              </p>
              <div className="mt-6 space-y-4">
                <label className="block space-y-2 text-label-lg">
                  Recipient name
                  <input
                    autoComplete="name"
                    {...register("name")}
                    aria-invalid={Boolean(errors.name)}
                    className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
                  />
                  {errors.name && (
                    <span className="block text-label-md text-light-error">
                      {errors.name.message}
                    </span>
                  )}
                </label>
                <label className="block space-y-2 text-label-lg">
                  Contact number
                  <input
                    type="tel"
                    autoComplete="tel"
                    placeholder="01XXXXXXXXX"
                    {...register("phone")}
                    aria-invalid={Boolean(errors.phone)}
                    className="w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
                  />
                  {errors.phone && (
                    <span className="block text-label-md text-light-error">
                      {errors.phone.message}
                    </span>
                  )}
                </label>
                <label className="block space-y-2 text-label-lg">
                  Delivery address
                  <textarea
                    rows={3}
                    autoComplete="street-address"
                    placeholder="House, road, area, city"
                    {...register("address")}
                    aria-invalid={Boolean(errors.address)}
                    className="w-full resize-y rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
                  />
                  {errors.address && (
                    <span className="block text-label-md text-light-error">
                      {errors.address.message}
                    </span>
                  )}
                </label>
              </div>
              <button
                type="button"
                onClick={() => void continueToPayment()}
                className="mt-6 min-h-12 w-full rounded-full bg-light-primary px-6 text-label-lg text-white hover:bg-light-primary-container sm:w-auto"
              >
                Continue to Payment
              </button>
            </section>
          ) : (
            <section className="rounded-lg border border-light-outline-variant bg-white p-5 md:p-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-headline-md">
                    Payment Method
                  </h2>
                  <p className="mt-1 text-body-md text-light-on-surface-variant">
                    Choose how you would like to pay.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-10 rounded-full border border-light-outline-variant px-4 text-label-md hover:bg-botanical-tint"
                >
                  Edit delivery
                </button>
              </div>
              <div className="mt-5 space-y-3">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${paymentMethod === "cod" ? "border-light-primary bg-light-surface-container-low" : "border-light-outline-variant hover:bg-light-surface"}`}
                >
                  <input
                    type="radio"
                    value="cod"
                    {...register("paymentMethod")}
                    className="mt-1 accent-light-primary"
                  />
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-botanical-tint text-on-botanical-tint">
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined"
                    >
                      local_shipping
                    </span>
                  </span>
                  <span>
                    <strong className="block text-title-md">
                      Cash on Delivery
                    </strong>
                    <span className="mt-1 block text-body-md text-light-on-surface-variant">
                      Pay when your groceries arrive.
                    </span>
                  </span>
                </label>
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${paymentMethod === "sslcommerz" ? "border-light-primary bg-light-surface-container-low" : "border-light-outline-variant hover:bg-light-surface"}`}
                >
                  <input
                    type="radio"
                    value="sslcommerz"
                    {...register("paymentMethod")}
                    className="mt-1 accent-light-primary"
                  />
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-light-surface-container text-light-primary">
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined"
                    >
                      lock
                    </span>
                  </span>
                  <span>
                    <strong className="block text-title-md">
                      Secure payment via SSLCommerz
                    </strong>
                    <span className="mt-1 block text-body-md text-light-on-surface-variant">
                      Continue to the secure payment gateway.
                    </span>
                  </span>
                </label>
              </div>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-12 rounded-full border border-light-outline-variant px-6 text-label-lg hover:bg-botanical-tint"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-light-primary px-6 text-label-lg text-white hover:bg-light-primary-container disabled:cursor-wait disabled:opacity-50"
                >
                  <span>
                    {submitting
                      ? "Placing order…"
                      : `Place Order · ${formatBDT(cart.total)}`}
                  </span>
                  {submitting && (
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined animate-spin"
                    >
                      progress_activity
                    </span>
                  )}
                </button>
              </div>
            </section>
          )}
        </form>
        <aside className="space-y-5 rounded-lg border border-light-outline-variant bg-white p-5 md:p-6">
          <h2 className="font-headline text-headline-md">Order Summary</h2>
          <div className="space-y-5">
            {groups.map((group) => (
              <section key={group.id} className="space-y-3">
                <h3 className="flex items-center gap-2 text-label-lg">
                  {
                    <span
                      aria-hidden="true"
                      className="material-symbols-outlined text-light-secondary"
                    >
                      storefront
                    </span>
                  }
                  {group.name}
                </h3>
                <div className="space-y-3">
                  {group.items.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-start justify-between gap-3 text-body-md"
                    >
                      <div className="min-w-0">
                        <p className="truncate">{item.product.name}</p>
                        <p className="text-label-md text-light-on-surface-variant">
                          {item.quantity} ×{" "}
                          {formatBDT(
                            item.product.discountPrice ?? item.product.price,
                          )}
                        </p>
                      </div>
                      <span className="shrink-0 tabular-nums">
                        {formatBDT(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="space-y-1 border-t border-light-outline-variant pt-2 text-body-md">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {formatBDT(group.subtotal)}
                    </span>
                  </div>
                  {group.discount > 0 && (
                    <div className="flex justify-between text-on-botanical-tint">
                      <span>Discount</span>
                      <span className="tabular-nums">
                        −{formatBDT(group.discount)}
                      </span>
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
          <div className="space-y-3 border-t border-light-outline-variant pt-4 text-body-md">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatBDT(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Discount</span>
              <span className="tabular-nums text-on-botanical-tint">
                −{formatBDT(cart.discount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Delivery (one per checkout)</span>
              <span className="tabular-nums">
                {cart.deliveryCharge ? formatBDT(cart.deliveryCharge) : "Free"}
              </span>
            </div>
            <div className="flex justify-between border-t border-light-outline-variant pt-3 text-title-lg">
              <span>Total</span>
              <span className="tabular-nums">{formatBDT(cart.total)}</span>
            </div>
          </div>
          <Link
            href="/dashboard/customer/cart"
            className="block text-center text-label-md text-light-primary underline"
          >
            Return to Cart
          </Link>
        </aside>
      </div>
    </main>
  );
}
