"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api-client";

type Overview = {
  stats: Record<string, number>;
  revenueByDay: { date: string; revenue: number }[];
  ordersByStatus: { status: string; count: number }[];
};
type Manager = {
  _id: string;
  name: string;
  email: string;
  status: "active" | "inactive";
  store: { _id: string; name: string } | null;
  productCount: number;
};
type Transaction = {
  tranId: string;
  orderNos: string[];
  customer: { name: string; email: string };
  amount: number;
  status: string;
  createdAt: string;
};
type PageData<T> = {
  items: T[];
  meta: { total: number; page: number; pages: number; limit: number };
};
const card = "rounded-lg border border-light-outline-variant bg-white p-5";
const money = (value: number) => `৳${value.toLocaleString("en-US")}`;
const statusClass = (status: string) =>
  status === "paid" || status === "active"
    ? "bg-botanical-tint text-on-botanical-tint"
    : status === "failed" || status === "cancelled" || status === "inactive"
      ? "bg-light-surface-container text-light-on-surface-variant"
      : "bg-tangerine-tint text-on-tangerine-tint";
const colors = [
  "#0F3D2E",
  "#C6F135",
  "#F28C28",
  "#769B88",
  "#DCE4DE",
  "#6A8C7B",
];

function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry: () => void;
}) {
  return (
    <div className={`${card} text-center`}>
      <p className="text-body-md text-light-error">{message}</p>
      <button
        onClick={retry}
        className="mt-4 rounded-full bg-light-primary px-5 py-3 text-label-lg text-white"
      >
        Try again
      </button>
    </div>
  );
}

export default function AdminPages({
  section,
}: {
  section: "overview" | "managers" | "transactions";
}) {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [transactions, setTransactions] =
    useState<PageData<Transaction> | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const search = useSearchParams();
  const filter = search.get("status") ?? "all";
  const page = Number(search.get("page") ?? "1");
  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      if (section === "overview")
        setOverview(await apiRequest<Overview>("/admin/overview"));
      if (section === "managers") {
        const result = await apiRequest<{ items: Manager[] }>(
          "/admin/managers",
        );
        setManagers(result.items);
      }
      if (section === "transactions") {
        const query = new URLSearchParams({ page: String(page), limit: "10" });
        if (filter !== "all") query.set("status", filter);
        setTransactions(
          await apiRequest<PageData<Transaction>>(
            `/admin/transactions?${query}`,
          ),
        );
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not load this page. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [section, filter, page]);
  useEffect(() => {
    void load();
  }, [load]);
  const changeStatus = async (manager: Manager) => {
    const next = manager.status === "active" ? "inactive" : "active";
    if (
      !window.confirm(
        `${next === "active" ? "Activate" : "Deactivate"} ${manager.name}?`,
      )
    )
      return;
    setBusy(true);
    try {
      await apiRequest(`/admin/managers/${manager._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      toast.success(
        `Manager ${next === "active" ? "activated" : "deactivated"}`,
      );
      await load();
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Could not update manager status.",
      );
    } finally {
      setBusy(false);
    }
  };
  const heading =
    section === "overview"
      ? "Admin Overview"
      : section === "managers"
        ? "Store Managers"
        : "Transactions";
  return (
    <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 md:px-8 md:py-8">
      <div>
        <p className="text-label-md uppercase tracking-wide text-light-secondary">
          GreenBasket administration
        </p>
        <h2 className="mt-1 font-headline text-headline-lg">{heading}</h2>
      </div>
      {error && <ErrorState message={error} retry={() => void load()} />}
      {section === "overview" &&
        (overview ? (
          <>
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              {[
                ["Customers", "totalCustomers", "group"],
                ["Store Managers", "totalManagers", "storefront"],
                ["Stores", "totalStores", "store"],
                ["Products", "totalProducts", "inventory_2"],
                ["Orders", "totalOrders", "receipt_long"],
                ["Pending Orders", "pendingOrders", "pending_actions"],
                ["Delivered Orders", "deliveredOrders", "task_alt"],
                ["Total Revenue", "totalRevenue", "payments"],
              ].map(([label, key, icon]) => (
                <article className={card} key={key}>
                  <div className="flex items-center justify-between text-light-secondary">
                    <span className="text-body-md">{label}</span>
                    <span
                      className="material-symbols-outlined"
                      aria-hidden="true"
                    >
                      {icon}
                    </span>
                  </div>
                  <p className="mt-4 font-headline text-headline-md tabular-nums">
                    {key === "totalRevenue"
                      ? money(overview.stats[key] ?? 0)
                      : (overview.stats[key] ?? 0).toLocaleString("en-US")}
                  </p>
                </article>
              ))}
            </div>
            <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
              <section className={card}>
                <h3 className="text-title-lg">Revenue by day</h3>
                <div className="mt-5 h-72">
                  {overview.revenueByDay.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={overview.revenueByDay}
                        margin={{ top: 8, right: 8, left: 4, bottom: 4 }}
                      >
                        <CartesianGrid stroke="#DCE4DE" strokeDasharray="3 3" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis
                          tick={{ fontSize: 11 }}
                          tickFormatter={(value: number) =>
                            `৳${value >= 1000 ? `${value / 1000}k` : value}`
                          }
                        />
                        <Tooltip formatter={(value) => money(Number(value))} />
                        <Line
                          type="monotone"
                          dataKey="revenue"
                          stroke="#0F3D2E"
                          strokeWidth={3}
                          dot={{ fill: "#F28C28", r: 3 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="grid h-full place-items-center text-body-md text-light-secondary">
                      No revenue recorded yet.
                    </div>
                  )}
                </div>
              </section>
              <section className={card}>
                <h3 className="text-title-lg">Orders by status</h3>
                <div className="mt-4 h-72">
                  {overview.ordersByStatus.length ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={overview.ordersByStatus}
                          dataKey="count"
                          nameKey="status"
                          innerRadius="55%"
                          outerRadius="78%"
                          paddingAngle={3}
                        >
                          {overview.ordersByStatus.map((item, index) => (
                            <Cell
                              key={item.status}
                              fill={colors[index % colors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="grid h-full place-items-center text-body-md text-light-secondary">
                      No orders yet.
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
                  {overview.ordersByStatus.map((item, index) => (
                    <span
                      key={item.status}
                      className="inline-flex items-center gap-1 text-label-md"
                    >
                      <i
                        className="size-2 rounded-full"
                        style={{
                          backgroundColor: colors[index % colors.length],
                        }}
                      />
                      {item.status} · {item.count}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </>
        ) : (
          !error && (
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={i}
                  className={`${card} h-28 animate-pulse bg-light-surface-container`}
                />
              ))}
            </div>
          )
        ))}
      {section === "managers" &&
        (loading ? (
          <div
            className={`${card} h-64 animate-pulse bg-light-surface-container`}
          />
        ) : managers.length ? (
          <section className={card}>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-light-outline-variant text-label-md text-light-secondary">
                    {[
                      "Name",
                      "Email",
                      "Store",
                      "Products",
                      "Status",
                      "Action",
                    ].map((x) => (
                      <th className="px-3 py-3 font-medium" key={x}>
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {managers.map((manager) => (
                    <tr
                      key={manager._id}
                      className="border-b border-light-outline-variant last:border-0"
                    >
                      <td className="px-3 py-4 text-label-lg">
                        {manager.name}
                      </td>
                      <td className="px-3 py-4 text-body-md">
                        {manager.email}
                      </td>
                      <td className="px-3 py-4 text-body-md">
                        {manager.store?.name ?? "No store"}
                      </td>
                      <td className="px-3 py-4 tabular-nums">
                        {manager.productCount}
                      </td>
                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-label-md capitalize ${statusClass(manager.status)}`}
                        >
                          {manager.status}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <button
                          disabled={busy}
                          onClick={() => void changeStatus(manager)}
                          className="min-h-10 rounded-full border border-light-outline-variant px-4 text-label-md transition-colors hover:bg-botanical-tint disabled:opacity-50"
                        >
                          {manager.status === "active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-3 md:hidden">
              {managers.map((manager) => (
                <article
                  key={manager._id}
                  className="rounded-lg border border-light-outline-variant p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-label-lg">{manager.name}</h3>
                      <p className="break-all text-body-md text-light-secondary">
                        {manager.email}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-label-md capitalize ${statusClass(manager.status)}`}
                    >
                      {manager.status}
                    </span>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-body-md">
                    <div>
                      <dt className="text-label-md text-light-secondary">
                        Store
                      </dt>
                      <dd>{manager.store?.name ?? "No store"}</dd>
                    </div>
                    <div>
                      <dt className="text-label-md text-light-secondary">
                        Products
                      </dt>
                      <dd>{manager.productCount}</dd>
                    </div>
                  </dl>
                  <button
                    disabled={busy}
                    onClick={() => void changeStatus(manager)}
                    className="mt-4 min-h-10 w-full rounded-full border border-light-outline-variant px-4 text-label-md transition-colors hover:bg-botanical-tint disabled:opacity-50"
                  >
                    {manager.status === "active" ? "Deactivate" : "Activate"}
                  </button>
                </article>
              ))}
            </div>
          </section>
        ) : (
          !error && (
            <div className={card}>
              <p className="py-10 text-center text-body-md text-light-secondary">
                No store managers found.
              </p>
            </div>
          )
        ))}
      {section === "transactions" && (
        <>
          <div className="flex flex-wrap gap-2">
            {["all", "paid", "unpaid", "failed", "cancelled"].map((value) => (
              <a
                key={value}
                href={`/dashboard/admin/transactions${value === "all" ? "" : `?status=${value}`}`}
                className={`min-h-10 rounded-full px-4 py-2 text-label-md capitalize ${filter === value ? "bg-forest-green text-white" : "border border-light-outline-variant bg-white hover:bg-botanical-tint"}`}
              >
                {value}
              </a>
            ))}
          </div>
          {transactions ? (
            transactions.items.length ? (
              <>
                <section className={card}>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-light-outline-variant text-label-md text-light-secondary">
                          {[
                            "Transaction ID",
                            "Order number(s)",
                            "Customer",
                            "Amount",
                            "Status",
                            "Date",
                          ].map((x) => (
                            <th key={x} className="px-3 py-3 font-medium">
                              {x}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.items.map((tx) => (
                          <tr
                            key={tx.tranId}
                            className="border-b border-light-outline-variant last:border-0"
                          >
                            <td className="px-3 py-4 font-mono text-mono-sm">
                              {tx.tranId}
                            </td>
                            <td className="px-3 py-4 text-body-md">
                              {tx.orderNos.join(", ") || "—"}
                            </td>
                            <td className="px-3 py-4">
                              <p className="text-label-lg">
                                {tx.customer.name}
                              </p>
                              <p className="text-label-md text-light-secondary">
                                {tx.customer.email}
                              </p>
                            </td>
                            <td className="px-3 py-4 tabular-nums">
                              {money(tx.amount)}
                            </td>
                            <td className="px-3 py-4">
                              <span
                                className={`rounded-full px-3 py-1 text-label-md capitalize ${statusClass(tx.status)}`}
                              >
                                {tx.status}
                              </span>
                            </td>
                            <td className="px-3 py-4 text-body-md">
                              {new Date(tx.createdAt).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="space-y-3 md:hidden">
                    {transactions.items.map((tx) => (
                      <article
                        key={tx.tranId}
                        className="rounded-lg border border-light-outline-variant p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="min-w-0 break-all font-mono text-mono-sm">
                            {tx.tranId}
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-3 py-1 text-label-md capitalize ${statusClass(tx.status)}`}
                          >
                            {tx.status}
                          </span>
                        </div>
                        <p className="mt-3 break-all text-label-lg">
                          {tx.customer.name}
                        </p>
                        <p className="break-all text-body-md text-light-secondary">
                          {tx.customer.email}
                        </p>
                        <dl className="mt-3 grid grid-cols-2 gap-3 text-body-md">
                          <div>
                            <dt className="text-label-md text-light-secondary">
                              Orders
                            </dt>
                            <dd className="break-words">
                              {tx.orderNos.join(", ") || "—"}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-label-md text-light-secondary">
                              Amount
                            </dt>
                            <dd className="tabular-nums">{money(tx.amount)}</dd>
                          </div>
                          <div>
                            <dt className="text-label-md text-light-secondary">
                              Date
                            </dt>
                            <dd>
                              {new Date(tx.createdAt).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </dd>
                          </div>
                        </dl>
                      </article>
                    ))}
                  </div>
                </section>
                <div className="flex flex-wrap items-center justify-between gap-3 text-body-md">
                  <span>
                    {transactions.meta.total} transactions · Page{" "}
                    {transactions.meta.page} of{" "}
                    {Math.max(1, transactions.meta.pages)}
                  </span>
                  <div className="flex gap-2">
                    <a
                      aria-disabled={page <= 1}
                      className={`min-h-10 rounded-full border px-4 py-2 ${page <= 1 ? "pointer-events-none opacity-40" : ""}`}
                      href={`/dashboard/admin/transactions?${filter === "all" ? "" : `status=${filter}&`}page=${page - 1}`}
                    >
                      Previous
                    </a>
                    <a
                      aria-disabled={page >= transactions.meta.pages}
                      className={`min-h-10 rounded-full border px-4 py-2 ${page >= transactions.meta.pages ? "pointer-events-none opacity-40" : ""}`}
                      href={`/dashboard/admin/transactions?${filter === "all" ? "" : `status=${filter}&`}page=${page + 1}`}
                    >
                      Next
                    </a>
                  </div>
                </div>
              </>
            ) : (
              <div className={`${card} py-12 text-center`}>
                <span className="material-symbols-outlined text-4xl text-light-secondary">
                  payments
                </span>
                <h3 className="mt-3 text-title-lg">No transactions found</h3>
                <p className="mt-1 text-body-md text-light-secondary">
                  There are no {filter === "all" ? "" : `${filter} `}
                  transactions to display.
                </p>
              </div>
            )
          ) : (
            !error && (
              <div
                className={`${card} h-64 animate-pulse bg-light-surface-container`}
              />
            )
          )}
        </>
      )}
    </div>
  );
}
