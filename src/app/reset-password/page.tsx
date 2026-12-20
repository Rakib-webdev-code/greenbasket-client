import { Suspense } from "react";
import { ResetForm } from "@/components/AuthForms";
import { LoadingScreen } from "@/components/SiteShell";
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ResetForm />
    </Suspense>
  );
}
