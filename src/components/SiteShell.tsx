"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { dashboardFor, useAuth } from "@/lib/auth";
import toast from "react-hot-toast";
import { useCart } from "@/lib/cart";
const icon = (name: string) => (
  <span aria-hidden="true" className="material-symbols-outlined">
    {name}
  </span>
);
export function LoadingScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-light-surface">
      <div className="flex flex-col items-center gap-4 text-forest-green">
        <span className="material-symbols-outlined animate-pulse text-4xl">
          eco
        </span>
        <span className="font-headline text-headline-md">GreenBasket</span>
        <span className="text-label-md">Loading your market…</span>
      </div>
    </main>
  );
}
export function RouteGuard({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: string[];
}) {
  const { user, loading } = useAuth();
  const path = usePathname();
  const router = useRouter();
  if (loading) return <LoadingScreen />;
  if (!user) {
    router.replace(`/login?redirect=${encodeURIComponent(path)}`);
    return <LoadingScreen />;
  }
  if (roles && !roles.includes(user.role)) {
    router.replace(dashboardFor(user.role));
    return <LoadingScreen />;
  }
  return <>{children}</>;
}
export function Navbar() {
  const { user, loading, logout } = useAuth();
  const { cart } = useCart();
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const dashboard = user ? dashboardFor(user.role) : "/login";
  const profile =
    user?.role === "admin"
      ? "/dashboard/admin/profile"
      : `/dashboard/${user?.role}/profile`;
  return (
    <header className="sticky top-0 z-30 border-b border-dark-outline-variant bg-forest-green text-white">
      <div className="relative mx-auto flex h-20 max-w-[1280px] items-center justify-between gap-3 px-4 md:gap-6 md:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="grid size-10 place-items-center rounded-full bg-vivid-lime text-on-vivid-lime">
            {icon("eco")}
          </span>
          <span className="font-headline text-headline-md">GreenBasket</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className="text-label-lg text-dark-on-surface-variant hover:text-white"
          >
            Home
          </Link>
          <Link
            href="/shop"
            className="text-label-lg text-dark-on-surface-variant hover:text-white"
          >
            Shop
          </Link>
          {!loading && !user && (
            <>
              <Link
                href="/login"
                className="text-label-lg text-dark-on-surface-variant hover:text-white"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="text-label-lg text-dark-on-surface-variant hover:text-white"
              >
                Register
              </Link>
            </>
          )}
        </nav>
        <button
          type="button"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((value) => !value)}
          className="grid size-10 shrink-0 place-items-center rounded-full text-vivid-lime hover:bg-light-primary-container md:hidden"
        >
          {icon(mobileOpen ? "close" : "menu")}
        </button>
        {!loading && user && (
          <div className="flex items-center gap-2 md:gap-3">
            <Link
              href={dashboard}
              className="hidden rounded-full bg-light-primary-container px-4 py-2 text-label-lg md:block"
            >
              Dashboard
            </Link>
            {user.role === "customer" && (
              <Link
                href="/dashboard/customer/cart"
                aria-label={`Cart, ${cart.totalQuantity} items`}
                className="relative grid size-10 place-items-center rounded-full hover:bg-light-primary-container"
              >
                {icon("shopping_cart")}
                {cart.totalQuantity > 0 && (
                  <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-vivid-lime px-1 text-label-sm text-on-vivid-lime">
                    {cart.totalQuantity}
                  </span>
                )}
              </Link>
            )}
            <div className="relative">
              <button
                aria-expanded={open}
                aria-label="Open account menu"
                onClick={() => setOpen(!open)}
                className="flex size-10 items-center justify-center gap-2 rounded-full border border-dark-outline-variant bg-light-primary-container/60 p-1 sm:w-auto sm:pr-3"
              >
                <span className="grid size-8 place-items-center overflow-hidden rounded-full bg-vivid-lime font-label text-label-md text-on-vivid-lime">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    user.name.slice(0, 1).toUpperCase()
                  )}
                </span>
                <span className="hidden text-label-md sm:block">
                  {user.name}
                </span>
                {icon("expand_more")}
              </button>
              {open && (
                <div className="absolute right-0 z-50 mt-2 w-52 rounded-lg border border-light-outline-variant bg-white py-2 text-light-on-surface shadow-xl">
                  <Link
                    onClick={() => setOpen(false)}
                    className="block px-4 py-3 text-label-md hover:bg-botanical-tint"
                    href={dashboard}
                  >
                    Dashboard
                  </Link>
                  {user.role === "customer" && (
                    <Link
                      onClick={() => setOpen(false)}
                      className="block px-4 py-3 text-label-md hover:bg-botanical-tint"
                      href="/dashboard/customer/orders"
                    >
                      My Orders
                    </Link>
                  )}
                  <Link
                    onClick={() => setOpen(false)}
                    className="block px-4 py-3 text-label-md hover:bg-botanical-tint"
                    href={profile}
                  >
                    Profile
                  </Link>
                  <button
                    className="min-h-10 w-full px-4 py-3 text-left text-label-md text-light-error hover:bg-tangerine-tint"
                    onClick={async () => {
                      await logout();
                      toast.success("Signed out");
                      router.push("/");
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="absolute inset-x-4 top-[4.5rem] z-50 flex flex-col rounded-lg border border-dark-outline-variant bg-forest-green p-2 shadow-xl md:hidden"
          >
            <Link
              onClick={() => setMobileOpen(false)}
              href="/"
              className="min-h-11 rounded-md px-4 py-3 text-label-lg hover:bg-light-primary-container"
            >
              Home
            </Link>
            <Link
              onClick={() => setMobileOpen(false)}
              href="/shop"
              className="min-h-11 rounded-md px-4 py-3 text-label-lg hover:bg-light-primary-container"
            >
              Shop
            </Link>
            {!loading && !user && (
              <>
                <Link
                  onClick={() => setMobileOpen(false)}
                  href="/login"
                  className="min-h-11 rounded-md px-4 py-3 text-label-lg hover:bg-light-primary-container"
                >
                  Login
                </Link>
                <Link
                  onClick={() => setMobileOpen(false)}
                  href="/register"
                  className="min-h-11 rounded-md px-4 py-3 text-label-lg hover:bg-light-primary-container"
                >
                  Register
                </Link>
              </>
            )}
            {user && (
              <Link
                onClick={() => setMobileOpen(false)}
                href={dashboard}
                className="min-h-11 rounded-md px-4 py-3 text-label-lg hover:bg-light-primary-container"
              >
                Dashboard
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="bg-forest-green text-white">
      <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-8">
        <div className="grid gap-8 border-b border-dark-outline-variant pb-10 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-5">
            <Link href="/" className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-full bg-vivid-lime text-on-vivid-lime">
                {icon("eco")}
              </span>
              <span className="font-headline text-headline-md">
                GreenBasket
              </span>
            </Link>
            <p className="max-w-prose text-body-md text-dark-on-surface-variant">
              Fresh groceries from trusted local stores, delivered to your door
              across Bangladesh.
            </p>
          </div>
          <div className="flex flex-col gap-3 md:col-span-2">
            <h3 className="text-label-lg text-vivid-lime">Explore</h3>
            <Link
              className="text-body-md text-dark-on-surface-variant"
              href="/shop"
            >
              Shop groceries
            </Link>
            <Link
              className="text-body-md text-dark-on-surface-variant"
              href="/register"
            >
              Create account
            </Link>
          </div>
          <div className="flex flex-col gap-3 md:col-span-2">
            <h3 className="text-label-lg text-vivid-lime">Account</h3>
            <Link
              className="text-body-md text-dark-on-surface-variant"
              href="/login"
            >
              Sign in
            </Link>
            <Link
              className="text-body-md text-dark-on-surface-variant"
              href="/forgot-password"
            >
              Forgot password
            </Link>
          </div>
          <div className="flex flex-col gap-3 md:col-span-3">
            <h3 className="text-label-lg text-vivid-lime">Follow Us</h3>
            <a
              href="https://x.com"
              aria-label="GreenBasket on X"
              className="flex items-center gap-3 text-dark-on-surface-variant"
            >
              <svg
                className="size-5 fill-current"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835H1.254L8.08 2.25l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              @greenbasket
            </a>
          </div>
        </div>
        <p className="pt-6 text-center text-label-md text-dark-on-surface-variant">
          © 2026 GreenBasket. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
