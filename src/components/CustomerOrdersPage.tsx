"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { EmptyState, formatBDT, StatusBadge } from "@/components/CatalogUI";
import OrderTimeline from "@/components/OrderTimeline";
import {
  cancelCustomerOrder,
  loadCustomerOrders,
  type CustomerOrder,
  type OrderStatus,
} from "@/lib/customer-orders";

const filters: Array<{ value: OrderStatus | ""; label: string }> = [
  { value: "", label: "All orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "ready_for_delivery", label: "Ready for Delivery" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

function dateLabel(date: string) {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-BD", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }).format(parsed);
}
function canCancel(status: OrderStatus) {
  return status === "pending" || status === "confirmed";
}

function OrdersSkeleton() {
  return (
    <div aria-label="Loading orders" className="space-y-3">
      <div className="hidden animate-pulse rounded-lg border border-light-outline-variant bg-white p-4 md:block">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="grid grid-cols-7 gap-4 border-b border-light-outline-variant py-5 last:border-0"
          >
            <div className="col-span-2 h-5 rounded bg-light-surface-container" />
            <div className="h-5 rounded bg-light-surface-container" />
            <div className="h-5 rounded bg-light-surface-container" />
            <div className="h-5 rounded bg-light-surface-container" />
            <div className="h-5 rounded bg-light-surface-container" />
            <div className="h-5 rounded bg-light-surface-container" />
          </div>
        ))}
      </div>
      <div className="space-y-3 animate-pulse md:hidden">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-48 rounded-lg border border-light-outline-variant bg-white p-4"
          >
            <div className="h-6 w-32 rounded bg-light-surface-container" />
            <div className="mt-4 h-5 w-48 rounded bg-light-surface-container" />
            <div className="mt-4 h-12 rounded bg-light-surface-container" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CustomerOrdersPage() {
  const [filter, setFilter] = useState<OrderStatus | "">("");
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [cancelTarget, setCancelTarget] = useState<CustomerOrder | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const list = await loadCustomerOrders(filter);
      setOrders(list);
      setSelectedId((current) =>
        list.some((order) => order._id === current)
          ? current
          : (list[0]?._id ?? ""),
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not load your orders",
      );
    } finally {
      setLoading(false);
    }
  }, [filter]);
  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const confirmCancel = async () => {
    if (!cancelTarget || cancelBusy || !canCancel(cancelTarget.status)) return;
    setCancelBusy(true);
    try {
      await cancelCustomerOrder(cancelTarget._id);
      toast.success(`Order ${cancelTarget.orderNo} cancelled`);
      setCancelTarget(null);
      await loadOrders();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Could not cancel this order",
      );
    } finally {
      setCancelBusy(false);
    }
  };

  const selectedOrder =
    orders.find((order) => order._id === selectedId) ?? orders[0];
  const cancelButton = (order: CustomerOrder) => (
    <button
      type="button"
      disabled={!canCancel(order.status)}
      onClick={() => setCancelTarget(order)}
      className={`min-h-10 rounded-full border px-4 text-label-md transition-colors ${canCancel(order.status) ? "border-light-error/50 text-light-error hover:bg-tangerine-tint" : "cursor-not-allowed border-light-outline-variant text-light-on-surface-variant opacity-50"}`}
    >
      Cancel
    </button>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-6 md:gap-8 md:px-8 md:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-label-md uppercase text-light-on-surface-variant">
            Your shopping history
          </p>
          <h2 className="mt-1 font-headline text-headline-lg">My Orders</h2>
        </div>
        <label className="flex flex-col gap-2 text-label-md text-light-on-surface-variant">
          Filter orders
          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as OrderStatus | "")
            }
            className="min-h-11 min-w-52 rounded-md border border-light-outline-variant bg-white px-4 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
          >
            {filters.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-light-error/30 bg-white p-8 text-center"
        >
          <p className="text-label-lg text-light-error">{error}</p>
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="mt-4 rounded-full border border-light-outline-variant px-5 py-2 text-label-md hover:bg-botanical-tint"
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <OrdersSkeleton />
      ) : orders.length === 0 ? (
        <EmptyState
          title={filter ? "No matching orders" : "No orders yet"}
          description={
            filter
              ? "Try a different status filter to see your orders."
              : "Once you place an order, its progress and details will appear here."
          }
          action={
            !filter ? (
              <Link
                href="/shop"
                className="rounded-full bg-light-primary px-6 py-3 text-label-lg text-white"
              >
                Browse the Shop
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          {selectedOrder && <OrderTimeline order={selectedOrder} />}
          <section
            aria-label="Order history"
            className="overflow-hidden rounded-lg border border-light-outline-variant bg-white"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant p-5 md:px-6">
              <h3 className="font-headline text-headline-md">All Orders</h3>
              <span className="text-label-md text-light-on-surface-variant">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </span>
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead className="bg-light-surface">
                  <tr className="border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Store</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Order Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      onClick={() => setSelectedId(order._id)}
                      className={`cursor-pointer transition-colors hover:bg-light-surface-container-low ${order._id === selectedOrder?._id ? "bg-light-surface-container-low" : ""}`}
                    >
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => setSelectedId(order._id)}
                          aria-pressed={order._id === selectedOrder?._id}
                          className="font-mono text-mono-sm text-light-primary underline"
                        >
                          {order.orderNo}
                        </button>
                        <p className="mt-1 text-label-sm text-light-on-surface-variant">
                          {order.items.reduce(
                            (total, item) => total + item.quantity,
                            0,
                          )}{" "}
                          items
                        </p>
                      </td>
                      <td className="px-4 py-4 text-body-md">
                        {order.storeId.name}
                      </td>
                      <td className="px-4 py-4 text-body-md tabular-nums text-light-on-surface-variant">
                        {dateLabel(order.createdAt)}
                      </td>
                      <td className="px-4 py-4 text-label-lg tabular-nums">
                        {formatBDT(order.total)}
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td
                        className="px-4 py-4 text-right"
                        onClick={(event) => event.stopPropagation()}
                      >
                        {cancelButton(order)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-light-outline-variant md:hidden">
              {orders.map((order) => (
                <article
                  key={order._id}
                  className={`space-y-4 p-4 ${order._id === selectedOrder?._id ? "bg-light-surface-container-low" : ""}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedId(order._id)}
                        aria-pressed={order._id === selectedOrder?._id}
                        className="font-mono text-mono-sm text-light-primary underline"
                      >
                        {order.orderNo}
                      </button>
                      <p className="mt-1 text-label-md text-light-on-surface-variant">
                        {dateLabel(order.createdAt)} ·{" "}
                        {order.items.reduce(
                          (total, item) => total + item.quantity,
                          0,
                        )}{" "}
                        items
                      </p>
                    </div>
                    <strong className="shrink-0 text-title-md tabular-nums">
                      {formatBDT(order.total)}
                    </strong>
                  </div>
                  <p className="text-label-lg">{order.storeId.name}</p>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={order.paymentStatus} />
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="flex justify-end">{cancelButton(order)}</div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !cancelBusy)
              setCancelTarget(null);
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            className="w-full max-w-md rounded-xl border border-light-outline-variant bg-white p-6 shadow-2xl"
          >
            <span className="grid size-12 place-items-center rounded-full bg-tangerine-tint text-on-tangerine-tint">
              <span aria-hidden="true" className="material-symbols-outlined">
                event_busy
              </span>
            </span>
            <h2
              id="cancel-order-title"
              className="mt-4 font-headline text-headline-md"
            >
              Cancel this order?
            </h2>
            <p className="mt-2 text-body-md text-light-on-surface-variant">
              Order <strong>{cancelTarget.orderNo}</strong> will be cancelled
              and its items returned to stock.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={cancelBusy}
                onClick={() => setCancelTarget(null)}
                className="min-h-11 rounded-full border border-light-outline-variant px-5 text-label-lg hover:bg-botanical-tint disabled:opacity-40"
              >
                Keep order
              </button>
              <button
                type="button"
                disabled={cancelBusy}
                onClick={() => void confirmCancel()}
                className="min-h-11 rounded-full bg-light-error px-5 text-label-lg text-white hover:opacity-90 disabled:cursor-wait disabled:opacity-50"
              >
                {cancelBusy ? "Cancelling…" : "Cancel order"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
