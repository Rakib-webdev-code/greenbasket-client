"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Bar,
  BarChart,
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
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth";
import { EmptyState, formatBDT, StatusBadge } from "@/components/CatalogUI";

type StatusCount = { status: string; count: number };
type ManagerOverview = {
  stats: {
    totalProducts: number;
    availableProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalSales: number;
  };
  salesByDay: Array<{ date: string; sales: number; orders: number }>;
  ordersByStatus: StatusCount[];
  topProducts: Array<{ name: string; quantity: number; revenue: number }>;
};
type CustomerOverview = {
  stats: {
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalSpent: number;
  };
  recentOrders: Array<{
    _id: string;
    orderNo: string;
    storeName: string;
    createdAt: string;
    total: number;
    status: string;
    paymentStatus: string;
  }>;
  spendingByMonth: Array<{ month: string; spent: number }>;
  ordersByStatus: StatusCount[];
};
const chartColors = [
  "#0F3D2E",
  "#3B6756",
  "#87B5A1",
  "#C6F135",
  "#F28C28",
  "#717974",
  "#BA1A1A",
];
const titleStatus = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
const dateText = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });
function PageError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-light-error/30 bg-white p-6 text-body-md"
    >
      <p className="text-light-error">{message}</p>
      <button
        onClick={retry}
        className="mt-3 rounded-full border border-light-outline-variant px-4 py-2 text-label-md"
      >
        Try again
      </button>
    </div>
  );
}
function CardSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="h-28 animate-pulse rounded-lg border border-light-outline-variant bg-white p-4"
        >
          <div className="h-3 w-2/3 rounded bg-light-surface-container" />
          <div className="mt-6 h-8 w-1/2 rounded bg-light-surface-container" />
        </div>
      ))}
    </div>
  );
}
function StatCards({ items }: { items: Array<[string, number | string]> }) {
  return (
    <section className="grid grid-cols-2 items-stretch gap-3 lg:grid-cols-4">
      {items.map(([label, value], i) => (
        <article
          key={label}
          className={`flex min-h-28 flex-col justify-between rounded-lg border border-light-outline-variant p-4 md:p-6 ${i === items.length - 1 && label.toLowerCase().includes("sales") ? "border-forest-green bg-forest-green text-white" : ""}`}
        >
          <span
            className={`text-label-md ${i === items.length - 1 && label.toLowerCase().includes("sales") ? "text-vivid-lime" : "text-light-on-surface-variant"}`}
          >
            {label}
          </span>
          <strong className="font-headline text-headline-md tabular-nums">
            {value}
          </strong>
        </article>
      ))}
    </section>
  );
}
function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-light-outline-variant bg-white p-4 md:p-6">
      <h2 className="mb-4 font-headline text-title-lg">{title}</h2>
      {children}
    </section>
  );
}
function ChartEmpty() {
  return (
    <div className="grid h-56 place-items-center text-center text-body-md text-light-on-surface-variant">
      No chart data yet
    </div>
  );
}

export function ManagerOverviewPage() {
  const [data, setData] = useState<ManagerOverview | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await apiRequest<ManagerOverview>("/manager/overview"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load overview");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const stats = data?.stats;
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
      <div>
        <p className="text-label-md uppercase tracking-wider text-light-secondary">
          Store performance
        </p>
        <h2 className="mt-1 font-headline text-headline-lg">
          Inventory &amp; sales
        </h2>
      </div>
      {error ? (
        <PageError message={error} retry={() => void load()} />
      ) : loading ? (
        <CardSkeleton count={8} />
      ) : (
        data && (
          <>
            <StatCards
              items={[
                ["Total products", stats!.totalProducts],
                ["Available", stats!.availableProducts],
                ["Low stock", stats!.lowStockProducts],
                ["Out of stock", stats!.outOfStockProducts],
                ["Total orders", stats!.totalOrders],
                ["Pending orders", stats!.pendingOrders],
                ["Completed orders", stats!.completedOrders],
                ["Total sales", formatBDT(stats!.totalSales)],
              ]}
            />
            <div className="grid gap-5 lg:grid-cols-2">
              <ChartCard title="Sales by day">
                {data.salesByDay.some((x) => x.sales > 0) ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.salesByDay}>
                        <CartesianGrid stroke="#DCE4DE" strokeDasharray="4 4" />
                        <XAxis
                          dataKey="date"
                          tickFormatter={(x) => String(x).slice(5)}
                          tick={{ fontSize: 11 }}
                        />
                        <YAxis
                          tickFormatter={(x) =>
                            `৳${Number(x).toLocaleString("en-US")}`
                          }
                          tick={{ fontSize: 11 }}
                        />
                        <Tooltip formatter={(v) => formatBDT(Number(v))} />
                        <Line
                          type="monotone"
                          dataKey="sales"
                          stroke="#0F3D2E"
                          strokeWidth={3}
                          dot={{ fill: "#C6F135", stroke: "#0F3D2E", r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <ChartEmpty />
                )}
              </ChartCard>
              <ChartCard title="Top products">
                {data.topProducts.length ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={data.topProducts}
                        layout="vertical"
                        margin={{ left: 8, right: 12 }}
                      >
                        <CartesianGrid stroke="#DCE4DE" strokeDasharray="4 4" />
                        <XAxis type="number" tick={{ fontSize: 11 }} />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={105}
                          tick={{ fontSize: 11 }}
                        />
                        <Tooltip />
                        <Bar
                          dataKey="quantity"
                          fill="#3B6756"
                          radius={[0, 6, 6, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <ChartEmpty />
                )}
              </ChartCard>
            </div>
            <ChartCard title="Order status breakdown">
              {data.ordersByStatus.length ? (
                <div className="flex flex-wrap gap-3">
                  {data.ordersByStatus.map((row) => (
                    <div
                      key={row.status}
                      className="flex min-w-36 items-center justify-between gap-4 rounded-lg bg-light-surface-container-low p-4"
                    >
                      <StatusBadge status={row.status} />
                      <strong className="tabular-nums">{row.count}</strong>
                    </div>
                  ))}
                </div>
              ) : (
                <ChartEmpty />
              )}
            </ChartCard>
          </>
        )
      )}
    </div>
  );
}

type ManagerOrder = {
  _id: string;
  orderNo: string;
  customerId: { name: string };
  createdAt: string;
  total: number;
  paymentStatus: string;
  status: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    discountPrice?: number | null;
  }>;
};
const nextStatus: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["ready_for_delivery"],
  ready_for_delivery: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
};
const orderStatuses = [
  "pending",
  "confirmed",
  "processing",
  "ready_for_delivery",
  "out_for_delivery",
  "delivered",
  "cancelled",
];
export function ManagerOrdersPage() {
  const [orders, setOrders] = useState<ManagerOrder[]>([]),
    [status, setStatus] = useState(""),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(""),
    [expanded, setExpanded] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const q = status ? `?status=${status}` : "";
      setOrders(
        (await apiRequest<{ items: ManagerOrder[] }>(`/manager/orders${q}`))
          .items,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load orders");
    } finally {
      setLoading(false);
    }
  }, [status]);
  useEffect(() => {
    void load();
  }, [load]);
  const change = async (id: string, value: string) => {
    setBusy(id);
    try {
      await apiRequest(`/manager/orders/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: value }),
      });
      window.dispatchEvent(new Event("manager-orders-updated"));
      toast.success("Order status updated");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to update order");
    } finally {
      setBusy("");
    }
  };
  const orderCard = (order: ManagerOrder) => (
    <article
      key={order._id}
      className="rounded-lg border border-light-outline-variant bg-white p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-mono-sm">#{order.orderNo}</p>
          <p className="mt-1 text-label-lg">
            {order.customerId?.name ?? "Customer"}
          </p>
        </div>
        <strong className="tabular-nums">{formatBDT(order.total)}</strong>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={order.paymentStatus} />
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-2 text-body-md text-light-on-surface-variant">
        {dateText(order.createdAt)}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="text-label-md">
          Update status{" "}
          <select
            aria-label={`Update status for ${order.orderNo}`}
            disabled={busy === order._id || !nextStatus[order.status]?.length}
            value={order.status}
            onChange={(e) => void change(order._id, e.target.value)}
            className="ml-2 rounded-md border border-light-outline-variant bg-white px-3 py-2"
          >
            {[order.status, ...(nextStatus[order.status] ?? [])].map((s) => (
              <option key={s} value={s}>
                {titleStatus(s)}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setExpanded(expanded === order._id ? "" : order._id)}
          className="min-h-10 rounded-full border border-light-outline-variant px-4 text-label-md"
        >
          {expanded === order._id ? "Hide items" : "View items"}
        </button>
      </div>
      {expanded === order._id && (
        <ul className="mt-4 space-y-2 border-t border-light-outline-variant pt-3">
          {order.items.map((item, i) => (
            <li
              key={`${item.name}-${i}`}
              className="flex justify-between gap-3 text-body-md"
            >
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>
                {formatBDT((item.discountPrice ?? item.price) * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-label-md uppercase tracking-wider text-light-secondary">
            Store portal
          </p>
          <h2 className="mt-1 font-headline text-headline-lg">Manage orders</h2>
        </div>
        <label className="text-label-md">
          Filter by status{" "}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="ml-2 rounded-md border border-light-outline-variant bg-white px-3 py-2"
          >
            <option value="">All statuses</option>
            {orderStatuses.map((s) => (
              <option key={s} value={s}>
                {titleStatus(s)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error ? (
        <PageError message={error} retry={() => void load()} />
      ) : loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((x) => (
            <div
              key={x}
              className="h-32 animate-pulse rounded-lg bg-light-surface-container"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders found"
          description="Orders matching this status will appear here."
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-lg border border-light-outline-variant bg-white md:block">
            <table className="w-full text-left">
              <thead className="bg-light-surface-container-low text-label-md text-light-on-surface-variant">
                <tr>
                  {[
                    "Order",
                    "Customer",
                    "Order date",
                    "Total",
                    "Payment status",
                    "Order status",
                    "Update",
                  ].map((x) => (
                    <th key={x} className="px-4 py-3">
                      {x}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr
                    key={o._id}
                    className="border-t border-light-outline-variant"
                  >
                    <td className="px-4 py-4 font-mono text-mono-sm">
                      #{o.orderNo}
                    </td>
                    <td className="px-4 py-4">
                      {o.customerId?.name ?? "Customer"}
                    </td>
                    <td className="px-4 py-4">{dateText(o.createdAt)}</td>
                    <td className="px-4 py-4 tabular-nums">
                      {formatBDT(o.total)}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={o.paymentStatus} />
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-4">
                      <select
                        aria-label={`Update status for ${o.orderNo}`}
                        disabled={
                          busy === o._id || !nextStatus[o.status]?.length
                        }
                        value={o.status}
                        onChange={(e) => void change(o._id, e.target.value)}
                        className="max-w-44 rounded-md border border-light-outline-variant bg-white px-2 py-2"
                      >
                        {[o.status, ...(nextStatus[o.status] ?? [])].map(
                          (s) => (
                            <option key={s} value={s}>
                              {titleStatus(s)}
                            </option>
                          ),
                        )}
                      </select>
                      <button
                        onClick={() =>
                          setExpanded(expanded === o._id ? "" : o._id)
                        }
                        className="ml-2 text-label-md underline"
                      >
                        Items
                      </button>
                      {expanded === o._id && (
                        <div className="absolute z-10 mt-2 max-w-64 rounded-lg border bg-white p-3 shadow">
                          {o.items.map((item, i) => (
                            <p key={i} className="py-1 text-body-md">
                              {item.name} × {item.quantity}
                            </p>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 md:hidden">{orders.map(orderCard)}</div>
        </>
      )}
    </div>
  );
}

type Profile = {
  _id: string;
  name: string;
  email: string;
  photoURL: string;
  phone: string;
  address: string;
  role: "customer" | "manager" | "admin";
  createdAt: string;
};
type Store = { _id: string; name: string };
export function ProfilePage() {
  const { refresh } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null),
    [storeName, setStoreName] = useState(""),
    [since, setSince] = useState(""),
    [loading, setLoading] = useState(true),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const p = await apiRequest<Profile>("/users/me");
      setProfile(p);
      setSince(p.createdAt);
      if (p.role === "manager") {
        const store = await apiRequest<Store>("/manager/store");
        setStoreName(store.name);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load profile");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      let photoURL = profile.photoURL;
      if (photoFile) {
        const form = new FormData(); form.append("file", photoFile);
        const response = await fetch("/api/upload/image", { method: "POST", credentials: "include", body: form });
        const envelope = await response.json();
        if (!response.ok || !envelope.success) throw new Error(envelope.message ?? "Could not upload photo");
        const uploaded = envelope.data ?? envelope;
        photoURL = uploaded.imageUrl ?? uploaded.url ?? uploaded.image?.url ?? "";
        if (!photoURL) throw new Error("Upload did not return an image URL");
      }
      await apiRequest("/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: profile.name,
          photoURL,
          phone: profile.phone,
          address: profile.address,
        }),
      });
      if (profile.role === "manager")
        await apiRequest("/manager/store", {
          method: "PATCH",
          body: JSON.stringify({ name: storeName }),
        });
      await refresh();
      setPhotoFile(null);
      setProfile({ ...profile, photoURL });
      toast.success("Profile saved");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to save profile",
      );
    } finally {
      setSaving(false);
    }
  };
  if (loading)
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8">
        <div className="h-36 animate-pulse rounded-lg bg-light-surface-container" />
        <div className="h-80 animate-pulse rounded-lg bg-light-surface-container" />
      </div>
    );
  if (error || !profile)
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <PageError
          message={error || "Profile unavailable"}
          retry={() => void load()}
        />
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8 md:py-8">
      <section className="rounded-lg border border-light-outline-variant bg-white p-5 md:p-8">
        <div className="mb-6 flex items-center gap-4">
          <div className="size-20 overflow-hidden rounded-full bg-light-surface-container">
            {profile.photoURL && (
              <img
                src={profile.photoURL}
                alt="Profile preview"
                className="size-full object-cover"
              />
            )}
          </div>
          <div>
            <h2 className="font-headline text-headline-md">Your profile</h2>
            <p className="mt-1 text-body-md text-light-on-surface-variant">
              Member since {since ? dateText(since) : "—"}
            </p>
          </div>
        </div>
        <form onSubmit={save} className="space-y-5">
          {[
            ["name", "Full name", "text"],
            ["email", "Email address", "email"],
            ["phone", "Phone number", "tel"],
          ].map(([key, label, type]) => (
            <label key={key} className="block text-label-lg">
              {label}
              <input
                type={type}
                readOnly={key === "email"}
                required={key === "name"}
                value={(profile[key as keyof Profile] as string) ?? ""}
                onChange={(e) =>
                  setProfile({ ...profile, [key]: e.target.value })
                }
                className="mt-2 w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md read-only:bg-light-surface-container-low focus:border-light-primary focus:outline-none"
              />
            </label>
          ))}
          <label className="block text-label-lg">Photo URL<input type="url" value={profile.photoURL ?? ""} onChange={(event) => { setPhotoFile(null); setProfile({ ...profile, photoURL: event.target.value }); }} className="mt-2 w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none" /></label>
          <div className="flex flex-wrap items-center gap-3"><label className="inline-flex cursor-pointer rounded-full border border-light-outline-variant px-4 py-2 text-label-md">Upload from device<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (!file) return; if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3 * 1024 * 1024) { setPhotoError("Choose a JPG, PNG, or WebP image up to 3 MB"); return; } setPhotoError(""); setPhotoFile(file); }} /></label>{photoFile && <><img src={URL.createObjectURL(photoFile)} alt="Selected profile photo" className="size-12 rounded-full object-cover"/><button type="button" onClick={() => setPhotoFile(null)} className="text-label-md underline">Remove photo</button></>}</div>
          {photoError && <p className="text-body-md text-light-error">{photoError}</p>}
          <label className="block text-label-lg">
            Address
            <textarea
              rows={3}
              value={profile.address ?? ""}
              onChange={(e) =>
                setProfile({ ...profile, address: e.target.value })
              }
              className="mt-2 w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
            />
          </label>
          {profile.role === "manager" && (
            <label className="block text-label-lg">
              Store name
              <input
                value={storeName}
                required
                onChange={(e) => setStoreName(e.target.value)}
                className="mt-2 w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
          )}
          <button
            disabled={saving}
            className="min-h-12 w-full rounded-full bg-light-primary px-6 py-3 text-label-lg text-white hover:bg-light-primary-container disabled:opacity-50 sm:w-auto"
          >
            {saving ? "Saving…" : "Save profile"}
          </button>
        </form>
      </section>
    </div>
  );
}

export function CustomerOverviewPage() {
  const [data, setData] = useState<CustomerOverview | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const { user } = useAuth();
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await apiRequest<CustomerOverview>("/customer/overview"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load overview");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const stats = data?.stats;
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 py-6 pb-24 md:px-8 md:py-8">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-label-md uppercase tracking-wider text-light-secondary">
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </p>
          <h2 className="mt-1 font-headline text-headline-lg">
            Your order activity
          </h2>
        </div>
        <Link
          href="/shop"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-light-primary px-5 text-label-lg text-white"
        >
          Shop groceries
        </Link>
      </section>
      {error ? (
        <PageError message={error} retry={() => void load()} />
      ) : loading ? (
        <>
          <CardSkeleton />
          <div className="h-64 animate-pulse rounded-lg bg-light-surface-container" />
        </>
      ) : (
        data && (
          <>
            <StatCards
              items={[
                ["Total orders", stats!.totalOrders],
                ["Pending", stats!.pendingOrders],
                ["Completed", stats!.completedOrders],
                ["Cancelled", stats!.cancelledOrders],
              ]}
            />
            <div className="grid gap-5 lg:grid-cols-2">
              <ChartCard title="Spending by month">
                {data.spendingByMonth.some((x) => x.spent > 0) ? (
                  <>
                    <p className="mb-2 text-body-md text-light-on-surface-variant">
                      Paid orders · {formatBDT(stats!.totalSpent)} total
                    </p>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data.spendingByMonth}>
                          <CartesianGrid
                            stroke="#DCE4DE"
                            strokeDasharray="4 4"
                          />
                          <XAxis
                            dataKey="month"
                            tickFormatter={(x) =>
                              new Date(`${x}-01`).toLocaleDateString("en-US", {
                                month: "short",
                                timeZone: "UTC",
                              })
                            }
                          />
                          <YAxis
                            tickFormatter={(x) =>
                              `৳${Number(x).toLocaleString("en-US")}`
                            }
                          />
                          <Tooltip formatter={(v) => formatBDT(Number(v))} />
                          <Line
                            type="monotone"
                            dataKey="spent"
                            stroke="#0F3D2E"
                            strokeWidth={3}
                            dot={{ fill: "#C6F135", stroke: "#0F3D2E", r: 4 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                ) : (
                  <ChartEmpty />
                )}
              </ChartCard>
              <ChartCard title="Orders by status">
                {data.ordersByStatus.length ? (
                  <div className="flex flex-col items-center gap-3 sm:flex-row">
                    <div className="h-56 w-full sm:w-1/2">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={data.ordersByStatus}
                            dataKey="count"
                            nameKey="status"
                            innerRadius={55}
                            outerRadius={82}
                            paddingAngle={3}
                          >
                            {data.ordersByStatus.map((row, i) => (
                              <Cell
                                key={row.status}
                                fill={chartColors[i % chartColors.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(v, n) => [v, titleStatus(String(n))]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {data.ordersByStatus.map((row, i) => (
                        <div
                          key={row.status}
                          className="flex items-center gap-2 text-label-md"
                        >
                          <span
                            className="size-3 rounded-full"
                            style={{
                              backgroundColor:
                                chartColors[i % chartColors.length],
                            }}
                          />
                          {titleStatus(row.status)} · {row.count}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <ChartEmpty />
                )}
              </ChartCard>
            </div>
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-headline text-headline-md">
                  Recent orders
                </h2>
                <Link
                  href="/dashboard/customer/orders"
                  className="text-label-md text-light-primary underline"
                >
                  View all orders
                </Link>
              </div>
              {data.recentOrders.length ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {data.recentOrders.map((order) => (
                    <Link
                      href="/dashboard/customer/orders"
                      key={order._id}
                      className="rounded-lg border border-light-outline-variant bg-white p-4 transition-colors hover:bg-botanical-tint"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-mono-sm">
                          #{order.orderNo}
                        </span>
                        <StatusBadge status={order.status} />
                      </div>
                      <p className="mt-2 text-label-lg">
                        {order.storeName || "Local store"}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-light-outline-variant pt-3 text-body-md">
                        <span className="text-light-on-surface-variant">
                          {dateText(order.createdAt)} ·{" "}
                          <StatusBadge status={order.paymentStatus} />
                        </span>
                        <strong className="tabular-nums">
                          {formatBDT(order.total)}
                        </strong>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No orders yet"
                  description="Your recent orders will show here when you place an order."
                  action={
                    <Link
                      href="/shop"
                      className="rounded-full bg-light-primary px-5 py-3 text-label-lg text-white"
                    >
                      Explore the shop
                    </Link>
                  }
                />
              )}
            </section>
          </>
        )
      )}
      <nav
        aria-label="Customer navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center justify-around border-t border-dark-outline-variant bg-forest-green text-light-on-primary md:hidden"
      >
        {[
          { href: "/", label: "Home", icon: "home" },
          { href: "/shop", label: "Shop", icon: "storefront" },
          {
            href: "/dashboard/customer/cart",
            label: "Cart",
            icon: "shopping_cart",
          },
          {
            href: "/dashboard/customer/profile",
            label: "Account",
            icon: "person",
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-w-16 flex-col items-center gap-1 py-1 text-dark-on-surface-variant"
          >
            <span aria-hidden="true" className="material-symbols-outlined">
              {item.icon}
            </span>
            <span className="text-label-md">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
