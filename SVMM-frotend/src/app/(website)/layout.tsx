import type { ReactNode } from "react";
import { SiteFooter } from "@/components/website/layout/site-footer";
import { SiteHeader } from "@/components/website/layout/site-header";

export default function WebsiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="website-theme min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
