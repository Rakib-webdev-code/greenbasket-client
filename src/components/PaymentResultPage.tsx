"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { EmptyState, formatBDT, StatusBadge } from "@/components/CatalogUI";
import { useCart } from "@/lib/cart";

type ResultKind = "success" | "fail" | "cancel";
type PaymentStatus = {
  tranId: string;
  status: "paid" | "unpaid" | "failed" | "cancelled";
  amount: number;
  orderNos: string[];
};
const copy: Record<
  ResultKind,
  { title: string; message: string; icon: string }
> = {
  success: {
    title: "Payment complete",
    message:
      "Your payment has been confirmed and the store is preparing your order.",
    icon: "check_circle",
  },
  fail: {
    title: "Payment failed",
    message:
      "The payment could not be completed. Your cart is ready if you would like to try again.",
    icon: "error",
  },
  cancel: {
    title: "Payment cancelled",
    message:
      "The payment was cancelled. Your cart is still available when you are ready.",
    icon: "cancel",
  },
};

export default function PaymentResultPage({
  kind,
  tranId,
}: {
  kind: ResultKind;
  tranId?: string;
}) {
  const { refresh } = useCart();
  const [transaction, setTransaction] = useState<PaymentStatus | null>(null);
  const [loading, setLoading] = useState(kind === "success");
  const [error, setError] = useState("");

  const loadStatus = useCallback(async () => {
    if (kind !== "success") return;
    if (!tranId) {
      setError("The payment reference is missing from this link.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest<{ transaction: PaymentStatus }>(
        `/payments/status/${encodeURIComponent(tranId)}`,
      );
      setTransaction(result.transaction);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not load payment details",
      );
    } finally {
      await refresh();
      setLoading(false);
    }
  }, [kind, refresh, tranId]);
  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const message = copy[kind];
  const isSuccess = kind === "success";
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-[1280px] items-center justify-center px-4 py-10 md:px-8 md:py-16">
      <section className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-white p-6 text-center shadow-sm md:p-10">
        <span
          className={`mx-auto grid size-16 place-items-center rounded-full ${isSuccess ? "bg-botanical-tint text-on-botanical-tint" : kind === "fail" ? "bg-tangerine-tint text-on-tangerine-tint" : "bg-light-surface-container text-light-on-surface-variant"}`}
        >
          <span
            aria-hidden="true"
            className="material-symbols-outlined text-3xl"
          >
            {message.icon}
          </span>
        </span>
        <span
          className={`mt-5 inline-flex rounded-full px-4 py-2 text-label-md ${isSuccess ? "bg-botanical-tint text-on-botanical-tint" : kind === "fail" ? "bg-tangerine-tint text-on-tangerine-tint" : "bg-light-surface-container text-light-on-surface-variant"}`}
        >
          {isSuccess
            ? "Payment status"
            : kind === "fail"
              ? "Payment failed"
              : "Payment cancelled"}
        </span>
        <h1 className="mt-3 font-headline text-headline-lg">{message.title}</h1>
        <p className="mt-2 text-body-md text-light-on-surface-variant">
          {message.message}
        </p>
        {isSuccess && loading && (
          <div
            aria-label="Loading payment details"
            className="mt-6 animate-pulse space-y-3 rounded-lg border border-light-outline-variant p-5"
          >
            <div className="mx-auto h-5 w-28 rounded bg-light-surface-container" />
            <div className="mx-auto h-7 w-48 rounded bg-light-surface-container" />
            <div className="mx-auto h-5 w-36 rounded bg-light-surface-container" />
          </div>
        )}
        {isSuccess && error && (
          <div role="alert" className="mt-6">
            <EmptyState
              title="Payment details unavailable"
              description={error}
              action={
                <button
                  type="button"
                  onClick={() => void loadStatus()}
                  className="rounded-full border border-light-outline-variant px-5 py-3 text-label-lg hover:bg-botanical-tint"
                >
                  Try again
                </button>
              }
            />
          </div>
        )}
        {isSuccess && transaction && !loading && (
          <div className="mt-6 space-y-4 rounded-lg border border-light-outline-variant bg-light-surface p-5 text-left">
            <div className="flex items-center justify-between gap-3">
              <span className="text-label-md text-light-on-surface-variant">
                Status
              </span>
              <StatusBadge status={transaction.status} />
            </div>
            <div className="border-t border-light-outline-variant pt-3">
              <p className="text-label-md text-light-on-surface-variant">
                Order number{transaction.orderNos.length === 1 ? "" : "s"}
              </p>
              <p className="mt-1 break-words font-mono text-body-md">
                {transaction.orderNos.length
                  ? transaction.orderNos.join(", ")
                  : "Order details are being prepared"}
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-light-outline-variant pt-3">
              <span className="text-label-lg">Total paid</span>
              <span className="text-title-lg tabular-nums">
                {formatBDT(transaction.amount)}
              </span>
            </div>
            <div className="border-t border-light-outline-variant pt-3">
              <p className="text-label-md text-light-on-surface-variant">
                Transaction ID
              </p>
              <p className="mt-1 break-all font-mono text-body-md">
                {transaction.tranId}
              </p>
            </div>
          </div>
        )}
        {!isSuccess && tranId && (
          <div className="mt-6 rounded-lg border border-light-outline-variant bg-light-surface p-4 text-left">
            <p className="text-label-md text-light-on-surface-variant">
              Transaction reference
            </p>
            <p className="mt-1 break-all font-mono text-body-md">{tranId}</p>
          </div>
        )}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {kind === "success" ? (
            <>
              <Link
                href="/dashboard/customer/orders"
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-light-primary px-5 text-label-lg text-white hover:bg-light-primary-container"
              >
                View My Orders
              </Link>
              <Link
                href="/shop"
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-light-outline-variant px-5 text-label-lg hover:bg-botanical-tint"
              >
                Continue shopping
              </Link>
            </>
          ) : kind === "fail" ? (
            <>
              <Link
                href="/dashboard/customer/checkout"
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-light-primary px-5 text-label-lg text-white hover:bg-light-primary-container"
              >
                Retry checkout
              </Link>
              <Link
                href="/dashboard/customer/cart"
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-light-outline-variant px-5 text-label-lg hover:bg-botanical-tint"
              >
                Return to Cart
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/dashboard/customer/cart"
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-light-primary px-5 text-label-lg text-white hover:bg-light-primary-container"
              >
                Return to Cart
              </Link>
              <Link
                href="/shop"
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-light-outline-variant px-5 text-label-lg hover:bg-botanical-tint"
              >
                Continue shopping
              </Link>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
