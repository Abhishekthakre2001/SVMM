"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpenCheck,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  FileText,
  FolderOpen,
  Gift,
  HeartPulse,
  Images,
  Inbox,
  LayoutDashboard,
  ListTree,
  Newspaper,
  PanelsTopLeft,
  Sparkles,
  Settings2,
  Stethoscope,
  UsersRound,
  Video,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/admin-auth-provider";
import { ADMIN_NAVIGATION_GROUPS } from "@/constants/navigation";
import { siteConfig } from "@/config/site";
import type { AdminNavigationIcon, AdminNavigationItem } from "@/types/navigation";
import { cx } from "@/utils/cx";

const icons = {
  dashboard: LayoutDashboard,
  pages: FileText,
  highlights: Sparkles,
  menus: ListTree,
  departments: Building2,
  treatments: HeartPulse,
  services: Activity,
  doctors: Stethoscope,
  facilities: PanelsTopLeft,
  research: BookOpenCheck,
  magazines: BookOpenCheck,
  auditReports: FileText,
  annualReports: BookOpenCheck,
  news: Newspaper,
  events: CalendarDays,
  bulletins: FileText,
  gallery: Images,
  galleryVideos: Video,
  galleryCategories: FolderOpen,
  banners: PanelsTopLeft,
  media: Video,
  inquiries: Inbox,
  donations: Gift,
  careers: BriefcaseBusiness,
  users: UsersRound,
  settings: Settings2,
  jeevanSeva: HeartPulse,
} satisfies Record<AdminNavigationIcon, typeof LayoutDashboard>;

export function AdminSidebar({
  isOpen,
  onNavigate,
}: {
  isOpen: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const { user } = useAdminAuth();

  return (
    <aside
      className={cx(
        "fixed inset-y-0 left-0 z-40 flex w-[272px] flex-col bg-secondary-dark px-3 py-4 text-white transition-transform duration-200 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <Link
        href="/admin"
        onClick={onNavigate}
        className="flex min-h-12 items-center gap-3 rounded-xl px-2"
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
        {/* {siteConfig.logoPath ? (
          <Image
            src={siteConfig.logoPath}
            alt=""
            width={40}
            height={40}
            className="size-10 rounded-lg bg-white object-contain p-1"
          />
        ) : (
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-white">
            <HeartPulse size={21} />
          </span>
        )} */}
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold">
            {siteConfig.shortName}
          </span>
          <span className="mt-0.5 block text-[10px] text-white/60">
            Content management
          </span>
        </span>
      </Link>

      <nav
        aria-label="Admin"
        className="mt-6 flex-1 space-y-5 overflow-y-auto px-1 pb-4 thin-scrollbar"
      >
        {ADMIN_NAVIGATION_GROUPS.map((group) => (
          <section key={group.title}>
            <h2 className="px-3 pb-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/50">
              {group.title}
            </h2>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.href}>
                  <NavigationLink
                    item={item}
                    active={
                      item.href === "/admin"
                        ? pathname === item.href
                        : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`)
                    }
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>

      <div className="border-t border-white/15 px-1 pt-3">
        <div className="flex items-center gap-3 rounded-xl px-3 py-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-white">
            <UsersRound size={16} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-medium">
              {user?.name ?? "Admin account"}
            </span>
            <span className="mt-0.5 block text-[10px] text-white/55">
              {user?.email ?? "Admin workspace"}
            </span>
          </span>
        </div>
      </div>
    </aside>
  );
}

function NavigationLink({
  item,
  active,
  onNavigate,
}: {
  item: AdminNavigationItem;
  active: boolean;
  onNavigate: () => void;
}) {
  const Icon = icons[item.icon];

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex min-h-9 items-center gap-3 rounded-lg px-3 text-[12px] transition-colors",
        active
          ? "bg-primary font-semibold text-white"
          : "text-white/75 hover:bg-white/10 hover:text-white",
      )}
    >
      <Icon size={15} strokeWidth={1.8} />
      {item.label}
    </Link>
  );
}
