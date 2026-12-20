"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboardFor, useAuth } from "@/lib/auth";
import { LoadingScreen } from "@/components/SiteShell";

export default function DashboardRoleIndexPage() {
  const { user } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (user) router.replace(dashboardFor(user.role));
  }, [router, user]);
  return <LoadingScreen />;
}
