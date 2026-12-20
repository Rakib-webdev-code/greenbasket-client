import ComingSoon from "@/components/ComingSoon";
import {
  CustomerOverviewPage,
  ManagerOrdersPage,
  ManagerOverviewPage,
  ProfilePage,
} from "@/components/DashboardPages";
import AdminPages from "@/components/AdminPages";

export default async function DashboardComingSoonPage({
  params,
}: {
  params: Promise<{ role: string; path: string[] }>;
}) {
  const { role, path } = await params;
  const page = path.join("/");
  if (page === "profile") return <ProfilePage />;
  if (role === "manager" && page === "overview") return <ManagerOverviewPage />;
  if (role === "manager" && page === "orders") return <ManagerOrdersPage />;
  if (role === "customer" && page === "overview")
    return <CustomerOverviewPage />;
  if (
    ["overview", "managers", "transactions"].includes(path.join("/")) &&
    (await params).role === "admin"
  ) {
    return (
      <AdminPages
        section={path[0] as "overview" | "managers" | "transactions"}
      />
    );
  }
  const title =
    path
      .at(-1)
      ?.split("-")
      .map((part) => part[0]?.toUpperCase() + part.slice(1))
      .join(" ") ?? "Dashboard section";
  return <ComingSoon title={title} />;
}
