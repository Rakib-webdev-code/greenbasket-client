"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth, dashboardFor, type User } from "@/lib/auth";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { PasswordField } from "@/components/PasswordField";
import toast from "react-hot-toast";
import { LoadingScreen } from "@/components/SiteShell";

function safeRedirect(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//") ? value : null;
}

function AuthPageGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!loading && user) router.replace(dashboardFor(user.role));
  }, [loading, router, user]);
  if (loading || user) return <LoadingScreen />;
  return <>{children}</>;
}

export function LoginForm() { return <AuthPageGate><LoginFormContent /></AuthPageGate>; }
export function RegisterForm() { return <AuthPageGate><RegisterFormContent /></AuthPageGate>; }
export function ForgotForm() { return <AuthPageGate><ForgotFormContent /></AuthPageGate>; }
export function ResetForm() { return <AuthPageGate><ResetFormContent /></AuthPageGate>; }

const passwordRules = {
  upper: (value: string) => /[A-Z]/.test(value),
  lower: (value: string) => /[a-z]/.test(value),
  length: (value: string) => value.length >= 6,
};
const base =
  "w-full rounded-md border border-light-outline-variant bg-white px-4 py-3 text-body-md outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary";

function FormField({
  label,
  error,
  ...props
}: {
  label: string;
  error?: string;
  name: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-label-lg">{label}</span>
      <input className={base} {...props} />
      {error && (
        <span className="block text-body-md text-light-error">{error}</span>
      )}
    </label>
  );
}

function AuthFrame({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 py-8 md:px-8 md:py-12">
      <div className="grid overflow-hidden rounded-xl border border-light-outline-variant bg-white lg:grid-cols-2">
        <section className="flex flex-col justify-between gap-10 bg-forest-green p-8 text-white md:p-12">
          <div className="space-y-6">
            <span className="inline-flex rounded-full bg-vivid-lime px-4 py-2 text-label-md text-on-vivid-lime">
              {eyebrow}
            </span>
            <h1 className="font-headline text-headline-lg text-balance">
              Fresh groceries, closer to home.
            </h1>
            <p className="max-w-prose text-body-lg text-dark-on-surface-variant">
              Discover trusted local stores and bring the best of Bangladesh’s
              market to your table.
            </p>
          </div>
          <p className="font-headline text-title-lg text-vivid-lime">
            Good food grows community.
          </p>
        </section>
        <section className="p-6 md:p-12">
          <div className="mx-auto max-w-md space-y-7">
            <div>
              <h2 className="font-headline text-headline-md">{title}</h2>
            </div>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}

function apiError(response: unknown) {
  if (typeof response === "object" && response && "message" in response)
    return String((response as { message: unknown }).message);
  return "Something went wrong. Please try again.";
}

function LoginFormContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const schema = z.object({
    email: z.email("Enter a valid email"),
    password: z.string().min(1, "Enter your password"),
  });
  type Values = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  const finishGoogleLogin = useCallback(
    (account?: User) => {
      router.replace(
        safeRedirect(params.get("redirect")) || dashboardFor(account?.role ?? "customer"),
      );
    },
    [params, router],
  );
  const submit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(apiError(result));
      await refresh();
      const account = result.data?.user as User | undefined;
      toast.success("Welcome back");
      router.replace(
        safeRedirect(params.get("redirect")) || dashboardFor(account?.role ?? "customer"),
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in");
    } finally {
      setBusy(false);
    }
  });

  return (
    <AuthFrame eyebrow="Welcome back" title="Sign in to GreenBasket">
      <form className="space-y-5" onSubmit={submit}>
        <FormField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <label className="block space-y-2">
          <span className="text-label-lg">Password</span>
          <PasswordField
            autoComplete="current-password"
            placeholder="Your password"
            className={base}
            error={errors.password?.message}
            {...register("password")}
          />
        </label>
        <div className="text-right">
          <Link
            className="text-label-md text-light-primary underline"
            href="/forgot-password"
          >
            Forgot password?
          </Link>
        </div>
        <button
          disabled={busy}
          className="w-full rounded-full bg-light-primary px-6 py-4 text-label-lg text-white transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <GoogleSignInButton role="customer" onSuccess={finishGoogleLogin} />
      <p className="text-center text-body-md">
        New to GreenBasket?{" "}
        <Link
          className="font-semibold text-light-primary underline"
          href="/register"
        >
          Create an account
        </Link>
      </p>
    </AuthFrame>
  );
}

function RegisterFormContent() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "manager">("customer");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState("");
  const schema = z.object({
    name: z.string().trim().min(2, "Enter your name"),
    email: z.email("Enter a valid email"),
    password: z
      .string()
      .min(6, "Use at least 6 characters")
      .regex(/[A-Z]/, "Add an uppercase letter")
      .regex(/[a-z]/, "Add a lowercase letter"),
  });
  type Values = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  const finishGoogleRegistration = useCallback(
    (account?: User) => {
      router.replace(dashboardFor(account?.role ?? role));
    },
    [role, router],
  );
  const submit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, role, photoURL: photoFile ? "" : photoUrl }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(apiError(result));
      let photoFailed = false;
      if (photoFile) {
        try {
          const login = await fetch("/api/auth/login", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: values.email, password: values.password }) });
          if (!login.ok) throw new Error("Login failed");
          const form = new FormData(); form.append("file", photoFile);
          const upload = await fetch("/api/upload/image", { method: "POST", credentials: "include", body: form });
          const uploaded = await upload.json();
          if (!upload.ok) throw new Error(apiError(uploaded));
          const url = uploaded.data?.imageUrl ?? uploaded.data?.url ?? uploaded.imageUrl ?? uploaded.url;
          if (typeof url !== "string") throw new Error("Upload returned no URL");
          const update = await fetch("/api/users/me", { method: "PATCH", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ photoURL: url }) });
          if (!update.ok) throw new Error("Profile update failed");
        } catch { photoFailed = true; }
        finally { await fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => undefined); await refresh(); }
      } else { await fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => undefined); await refresh(); }
      if (photoFailed) toast.error("Account created, but the photo could not be uploaded. You can add it later in your profile");
      else toast.success("Account created, please log in");
      router.push("/login");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to register",
      );
    } finally {
      setBusy(false);
    }
  });
  const rule = (valid: boolean, text: string) => (
    <li
      className={
        valid ? "text-on-botanical-tint" : "text-light-on-surface-variant"
      }
      key={text}
    >
      <span aria-hidden="true">{valid ? "✓" : "○"}</span> {text}
    </li>
  );

  return (
    <AuthFrame eyebrow="Join the market" title="Create your account">
      <form className="space-y-4" onSubmit={submit}>
        <FormField
          label="Full name"
          autoComplete="name"
          placeholder="Your name"
          error={errors.name?.message}
          {...register("name")}
        />
        <FormField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <label className="block space-y-2">
          <span className="text-label-lg">Password</span>
          <PasswordField
            autoComplete="new-password"
            placeholder="Create a password"
            className={base}
            error={errors.password?.message}
            {...register("password", {
              onChange: (event) => setPassword(event.target.value),
            })}
          />
        </label>
        <ul className="space-y-1 rounded-md bg-light-surface-container-low p-3 text-label-md">
          {rule(passwordRules.upper(password), "One uppercase letter")}
          {rule(passwordRules.lower(password), "One lowercase letter")}
          {rule(passwordRules.length(password), "At least 6 characters")}
        </ul>
        <label className="block space-y-2 text-label-lg">Photo URL<input type="url" value={photoUrl} onChange={(event) => { setPhotoUrl(event.target.value); setPhotoFile(null); setPhotoError(""); }} className={base} /></label>
        <label className="inline-flex cursor-pointer rounded-full border border-light-outline-variant px-4 py-2 text-label-md">Upload from device<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (!file) return; if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3 * 1024 * 1024) { setPhotoError("Choose a JPG, PNG, or WebP image up to 3 MB"); return; } setPhotoError(""); setPhotoFile(file); setPhotoUrl(""); }} /></label>
        {photoFile && <div className="flex items-center gap-3"><img src={URL.createObjectURL(photoFile)} alt="Selected profile photo" className="size-14 rounded-full object-cover"/><button type="button" onClick={() => setPhotoFile(null)} className="text-label-md underline">Remove photo</button></div>}
        {photoError && <p className="text-body-md text-light-error">{photoError}</p>}
        <fieldset className="space-y-2">
          <legend className="text-label-lg">I’m joining as</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["customer", "manager"] as const).map((accountRole) => (
              <button
                key={accountRole}
                type="button"
                aria-pressed={role === accountRole}
                onClick={() => setRole(accountRole)}
                className={`rounded-md border p-3 text-left ${role === accountRole ? "border-light-primary bg-botanical-tint" : "border-light-outline-variant"}`}
              >
                <span className="block text-label-lg">
                  {accountRole === "customer" ? "Normal User" : "Store Manager"}
                </span>
                <span className="text-label-md text-light-on-surface-variant">
                  {accountRole === "customer"
                    ? "Shop local groceries"
                    : "Manage your store"}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
        <button
          disabled={busy}
          className="w-full rounded-full bg-light-primary px-6 py-4 text-label-lg text-white hover:bg-light-primary-container disabled:opacity-40"
        >
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>
      <GoogleSignInButton role={role} onSuccess={finishGoogleRegistration} />
      <p className="text-center text-body-md">
        Already registered?{" "}
        <Link
          className="font-semibold text-light-primary underline"
          href="/login"
        >
          Sign in
        </Link>
      </p>
    </AuthFrame>
  );
}

function ForgotFormContent() {
  const [busy, setBusy] = useState(false);
  const schema = z.object({ email: z.email("Enter a valid email") });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>({ resolver: zodResolver(schema) });
  const submit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(apiError(result));
      toast.success(
        result.message ||
          "If the account exists, reset instructions are on their way.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to send reset link",
      );
    } finally {
      setBusy(false);
    }
  });
  return (
    <AuthFrame eyebrow="Account help" title="Reset your password">
      <p className="text-body-md text-light-on-surface-variant">
        Enter the email address for your account and we’ll send reset
        instructions.
      </p>
      <form className="space-y-5" onSubmit={submit}>
        <FormField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <button
          disabled={busy}
          className="w-full rounded-full bg-light-primary px-6 py-4 text-label-lg text-white hover:bg-light-primary-container disabled:opacity-40"
        >
          {busy ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <Link
        className="block text-center text-label-md text-light-primary underline"
        href="/login"
      >
        Back to sign in
      </Link>
    </AuthFrame>
  );
}

function ResetFormContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const schema = z
    .object({
      password: z.string().min(6).regex(/[A-Z]/).regex(/[a-z]/),
      confirm: z.string(),
    })
    .refine((values) => values.password === values.confirm, {
      path: ["confirm"],
      message: "Passwords must match",
    });
  type Values = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  const submit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: params.get("token"),
          password: values.password,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(apiError(result));
      toast.success("Password updated. Sign in to continue.");
      router.push("/login");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to reset password",
      );
    } finally {
      setBusy(false);
    }
  });
  return (
    <AuthFrame eyebrow="Account help" title="Choose a new password">
      <form className="space-y-5" onSubmit={submit}>
        <label className="block space-y-2">
          <span className="text-label-lg">New password</span>
          <PasswordField
            autoComplete="new-password"
            className={base}
            error={errors.password?.message}
            {...register("password")}
          />
        </label>
        <label className="block space-y-2">
          <span className="text-label-lg">Confirm password</span>
          <PasswordField
            autoComplete="new-password"
            className={base}
            error={errors.confirm?.message}
            {...register("confirm")}
          />
        </label>
        <button
          disabled={busy}
          className="w-full rounded-full bg-light-primary px-6 py-4 text-label-lg text-white hover:bg-light-primary-container disabled:opacity-40"
        >
          {busy ? "Updating…" : "Update password"}
        </button>
      </form>
    </AuthFrame>
  );
}

