import { Suspense } from "react";
import ShopPage from "@/components/ShopPage";
import { LoadingScreen } from "@/components/SiteShell";
export default function ShopRoute() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ShopPage />
    </Suspense>
  );
}
