"use client";

import { usePathname } from "next/navigation";
import { Footer, Navbar } from "@/components/SiteShell";
import { AssistantChat } from "@/components/AssistantChat";

export default function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard"))
    return (
      <>
        {children}
        <AssistantChat />
      </>
    );
  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <AssistantChat />
    </>
  );
}
