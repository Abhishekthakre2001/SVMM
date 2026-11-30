"use client";

import Link from "next/link";
import { Bell, ChevronDown, Menu, UserRound } from "lucide-react";
import { siteConfig } from "@/config/site";

export function AdminHeader({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur sm:px-7 lg:px-9">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Open admin navigation"
          className="grid size-9 place-items-center rounded-lg text-muted hover:bg-background hover:text-foreground lg:hidden"
          onClick={onMenuClick}
        >
          <Menu size={19} />
        </button>
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.13em] text-muted">
            Administration
          </p>
          <p className="hidden text-xs font-semibold text-foreground sm:block">
            {siteConfig.shortName}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <Link
          href="/"
          className="hidden rounded-lg px-3 py-2 text-xs font-medium text-secondary hover:bg-secondary/5 sm:inline-flex"
        >
          View website
        </Link>
        <button
          type="button"
          aria-label="Notifications"
          className="relative grid size-9 place-items-center rounded-lg text-muted hover:bg-background hover:text-foreground"
        >
          <Bell size={17} />
          <span className="absolute right-2 top-2 size-1.5 rounded-full bg-primary" />
        </button>
        <div className="hidden h-7 w-px bg-border sm:block" />
        <details className="relative">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl p-1.5 hover:bg-background">
            <span className="grid size-8 place-items-center rounded-full bg-secondary/10 text-secondary">
              <UserRound size={16} />
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-semibold text-foreground">
                Admin account
              </span>
              <span className="mt-0.5 block text-[10px] text-muted">
                Workspace access
              </span>
            </span>
            <ChevronDown size={14} className="hidden text-muted sm:block" />
          </summary>
          <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border bg-surface p-2 shadow-lg">
            <p className="px-3 py-2 text-xs text-muted">
              Authentication is not connected.
            </p>
            <Link
              href="/admin/settings"
              className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-background"
            >
              Website settings
            </Link>
            <Link
              href="/admin/login"
              className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-background"
            >
              Sign-in screen
            </Link>
          </div>
        </details>
      </div>
    </header>
  );
}
