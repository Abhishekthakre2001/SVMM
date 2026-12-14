import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, HeartPulse } from "lucide-react";
import { LoginForm } from "@/components/admin/common/login-form";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Admin sign in",
  description: `Sign in to the ${siteConfig.name} content management workspace.`,
};

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_0.88fr]">
      <section className="relative hidden overflow-hidden bg-secondary-dark p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        {/* <div className="absolute -right-36 top-12 size-[480px] rounded-full border border-white/10" />
        <div className="absolute -right-20 top-28 size-[360px] rounded-full border border-white/10" /> */}
        <Link
          href="/"
          className="relative flex w-fit items-center gap-3 text-sm font-semibold"
        >
          <span className="relative grid size-[60px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#FFA24D] via-[#F57C1F] to-[#D9580A] p-[3px] shadow-[0_8px_20px_rgba(245,124,31,0.35)] transition-transform duration-300 group-hover:scale-105">
            <span className="relative block size-full overflow-hidden rounded-full bg-white ring-2 ring-white">
              <Image
                src="/SVMMlogo.jpg"
                alt=""
                fill
                priority
                sizes="60px"
                className="object-cover"
              />
            </span>
          </span>
          {siteConfig.name}
        </Link>
        <div className="relative max-w-lg">
          <p className="text-xs font-medium uppercase tracking-[0.17em] text-primary-light">
            Content management
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.06em] xl:text-5xl">
            Keep institutional information clear and up to date.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-white/70">
            Manage the public website’s content and resources from one
            workspace.
          </p>
        </div>
        <p className="relative text-xs text-white/55">
          © {new Date().getFullYear()} {siteConfig.name}
        </p>
      </section>
      <section className="flex min-h-screen flex-col justify-center bg-background px-5 py-12 sm:px-10 lg:px-14 xl:px-20">
        <Link
          href="/"
          className="mb-12 inline-flex items-center gap-2 self-start text-xs text-muted hover:text-secondary"
        >
          <ArrowLeft size={14} /> Back to website
        </Link>
        <div className="mx-auto w-full max-w-[390px]">
          <div className="mb-8 lg:hidden">
            <Link
              href="/"
              className="flex items-center gap-3 text-sm font-semibold text-foreground"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-primary text-white">
                <HeartPulse size={21} />
              </span>
              {siteConfig.name}
            </Link>
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
            Admin workspace
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-foreground">
            Sign in
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Enter your administrator credentials to continue.
          </p>
          <div className="mt-8 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
            <LoginForm />
          </div>
          <p className="mt-6 text-center text-[11px] leading-5 text-muted">
            Your session is protected with a short-lived access token and a
            secure refresh cookie.
          </p>
        </div>
      </section>
    </main>
  );
}
