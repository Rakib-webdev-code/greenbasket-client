"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { dashboardFor, useAuth, type User } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { apiRequest } from "@/lib/api-client";
import { LoadingScreen } from "@/components/SiteShell";

type DashboardRole = User["role"];
type NavItem = { label: string; icon: string; href: string };
const roleNames: Record<DashboardRole, string> = {
  customer: "Customer Portal",
  manager: "Store Portal",
  admin: "Admin Portal",
};
const navItems: Record<DashboardRole, NavItem[]> = {
  customer: [
    {
      label: "Overview",
      icon: "dashboard",
      href: "/dashboard/customer/overview",
    },
    {
      label: "My Cart",
      icon: "shopping_basket",
      href: "/dashboard/customer/cart",
    },
    {
      label: "My Orders",
      icon: "receipt_long",
      href: "/dashboard/customer/orders",
    },
    { label: "Profile", icon: "person", href: "/dashboard/customer/profile" },
  ],
  manager: [
    {
      label: "Overview",
      icon: "dashboard",
      href: "/dashboard/manager/overview",
    },
    { label: "My Store", icon: "storefront", href: "/dashboard/manager/store" },
    {
      label: "Add Product",
      icon: "add_box",
      href: "/dashboard/manager/add-product",
    },
    {
      label: "Manage Orders",
      icon: "local_shipping",
      href: "/dashboard/manager/orders",
    },
    { label: "Profile", icon: "person", href: "/dashboard/manager/profile" },
  ],
  admin: [
    { label: "Overview", icon: "dashboard", href: "/dashboard/admin/overview" },
    {
      label: "Store Managers",
      icon: "group",
      href: "/dashboard/admin/managers",
    },
    {
      label: "Transactions",
      icon: "payments",
      href: "/dashboard/admin/transactions",
    },
    { label: "Profile", icon: "person", href: "/dashboard/admin/profile" },
  ],
};
const icon = (name: string) => (
  <span aria-hidden="true" className="material-symbols-outlined">
    {name}
  </span>
);

function pageTitle(pathname: string): string {
  const path = pathname.replace(/\/$/, "");
  const known: Record<string, string> = {
    "/dashboard/customer/overview": "Overview",
    "/dashboard/customer/cart": "My Cart",
    "/dashboard/customer/orders": "My Orders",
    "/dashboard/manager/overview": "Overview",
    "/dashboard/manager/store": "My Store",
    "/dashboard/manager/add-product": "Add Product",
    "/dashboard/manager/orders": "Manage Orders",
    "/dashboard/admin/overview": "Overview",
    "/dashboard/admin/managers": "Store Managers",
    "/dashboard/admin/transactions": "Transactions",
  };
  if (known[path]) return known[path];
  const last = path.split("/").filter(Boolean).at(-1) ?? "Overview";
  return last
    .split("-")
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}

function Sidebar({
  role,
  pathname,
  onNavigate,
  cartCount,
  pendingCount,
  mobile = false,
}: {
  role: DashboardRole;
  pathname: string;
  onNavigate: () => void;
  cartCount: number;
  pendingCount: number;
  mobile?: boolean;
}) {
  return (
    <aside
      className={`flex w-64 shrink-0 flex-col justify-between border-r border-dark-outline-variant bg-forest-green p-6 text-light-on-primary ${mobile ? "h-full" : "sticky top-0 hidden h-screen lg:flex"}`}
    >
      <div className="flex flex-col gap-8">
        <Link href="/" onClick={onNavigate} className="flex items-center gap-2">
          <span className="grid size-10 place-items-center rounded-full bg-vivid-lime text-on-vivid-lime">
            {icon("eco")}
          </span>
          <span className="font-headline text-headline-md">GreenBasket</span>
        </Link>
        <nav aria-label={`${role} dashboard`} className="flex flex-col gap-1">
          <p className="mb-1 px-4 text-label-md uppercase text-dark-on-surface-variant">
            {roleNames[role]}
          </p>
          {navItems[role].map((item) => {
            const active =
              pathname === item.href ||
              (item.href.endsWith("/overview") &&
                pathname === `/dashboard/${role}`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-full px-4 py-3 text-label-lg transition-colors ${active ? "bg-vivid-lime text-on-vivid-lime" : "text-dark-on-surface-variant hover:bg-light-primary-container hover:text-light-on-primary"}`}
              >
                {icon(item.icon)}
                <span>{item.label}</span>
                {item.label === "My Cart" && cartCount > 0 && (
                  <span className="ml-auto rounded-full bg-vivid-lime px-2 py-1 text-label-sm text-on-vivid-lime">
                    {cartCount}
                  </span>
                )}
                {item.label === "Manage Orders" && pendingCount > 0 && (
                  <span className="ml-auto rounded-full bg-light-primary-container px-2 py-1 text-label-sm text-vivid-lime">
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
      <Link
        href="/shop"
        onClick={onNavigate}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-dark-outline-variant px-4 py-3 text-label-md transition-colors hover:bg-light-primary-container"
      >
        {icon("open_in_new")}
        <span>View Storefront</span>
      </Link>
    </aside>
  );
}

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const { cart } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const sectionRole = pathname.split("/")[2];
  const validSectionRole =
    sectionRole === "customer" ||
    sectionRole === "manager" ||
    sectionRole === "admin";
  const title = useMemo(() => pageTitle(pathname), [pathname]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setRedirecting(true);
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }
    if (
      sectionRole !== undefined &&
      (!validSectionRole || sectionRole !== user.role)
    ) {
      setRedirecting(true);
      router.replace(dashboardFor(user.role));
      return;
    }
    setRedirecting(false);
  }, [loading, pathname, router, sectionRole, user, validSectionRole]);

  useEffect(() => {
    setDrawerOpen(false);
    setProfileOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (user?.role !== "manager") return;
    let active = true;
    const refreshPending = () => {
      apiRequest<{ stats: { pendingOrders: number } }>("/manager/overview")
        .then((overview) => {
          if (active) setPendingCount(overview.stats.pendingOrders);
        })
        .catch(() => {
          if (active) setPendingCount(0);
        });
    };
    refreshPending();
    window.addEventListener("manager-orders-updated", refreshPending);
    return () => {
      active = false;
      window.removeEventListener("manager-orders-updated", refreshPending);
    };
  }, [user?.role]);
  if (
    loading ||
    redirecting ||
    !user ||
    (sectionRole !== undefined &&
      (!validSectionRole || sectionRole !== user.role))
  )
    return <LoadingScreen />;
  const role = user.role;
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();
  const signOut = async () => {
    await logout();
    toast.success("Signed out");
    router.replace("/");
  };
  const goTo =
    role === "customer"
      ? "/dashboard/customer/profile"
      : `/dashboard/${role}/profile`;
  const userMenu = (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={profileOpen}
        onClick={() => setProfileOpen((open) => !open)}
        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface px-2 py-1 transition-colors hover:bg-botanical-tint"
      >
        <span className="grid size-8 place-items-center overflow-hidden rounded-full bg-forest-green font-label text-label-md text-vivid-lime">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            initials
          )}
        </span>
        <span className="hidden max-w-36 truncate text-label-md sm:inline">
          {user.name}
        </span>
        {icon("expand_more")}
      </button>
      {profileOpen && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-52 rounded-lg border border-light-outline-variant bg-white py-2 text-light-on-surface shadow-xl"
        >
          <Link
            role="menuitem"
            onClick={() => setProfileOpen(false)}
            className="block px-4 py-3 text-label-md hover:bg-botanical-tint"
            href={dashboardFor(role)}
          >
            Dashboard
          </Link>
          <Link
            role="menuitem"
            onClick={() => setProfileOpen(false)}
            className="block px-4 py-3 text-label-md hover:bg-botanical-tint"
            href={goTo}
          >
            Profile
          </Link>
          <button
            role="menuitem"
            onClick={() => void signOut()}
            className="w-full px-4 py-3 text-left text-label-md text-light-error hover:bg-tangerine-tint"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
  return (
    <div className="flex min-h-screen bg-light-surface">
      <Sidebar
        role={role}
        pathname={pathname}
        onNavigate={() => setDrawerOpen(false)}
        cartCount={cart.totalQuantity}
        pendingCount={pendingCount}
      />
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative h-full w-72 max-w-[85vw] shadow-xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full text-light-on-primary hover:bg-light-primary-container"
            >
              {icon("close")}
            </button>
            <Sidebar
              role={role}
              pathname={pathname}
              onNavigate={() => setDrawerOpen(false)}
              cartCount={cart.totalQuantity}
              pendingCount={pendingCount}
              mobile
            />
          </div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-light-outline-variant bg-white px-4 md:h-20 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="grid size-10 shrink-0 place-items-center rounded-full text-forest-green hover:bg-botanical-tint lg:hidden"
            >
              {icon("menu")}
            </button>
            <h1 className="truncate font-headline text-title-lg text-light-on-surface md:text-headline-md">
              {title}
            </h1>
          </div>
          {userMenu}
        </header>
        <main className="w-full flex-1">{children}</main>
      </div>
    </div>
  );
}
