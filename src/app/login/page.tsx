import { Suspense } from "react";
import { LoginForm } from "@/components/AuthForms";
import { LoadingScreen } from "@/components/SiteShell";
export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <LoginForm />
    </Suspense>
  );
}
