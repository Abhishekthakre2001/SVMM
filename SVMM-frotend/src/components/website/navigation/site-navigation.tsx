"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fraunces } from "next/font/google";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  FileText,
  HeartPulse,
  Menu,
  Newspaper,
  Stethoscope,
  Trophy,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  getMagazinePdfUrl,
  listAllMagazines,
  MagazineApiError,
  type Magazine,
} from "@/services/magazine-api";
import {
  FinancialReportApiError,
  getFinancialReportFileUrl,
  listAllFinancialReports,
  type FinancialReport,
} from "@/services/financial-reports-api";

/*
  Palette (from the Swami Vivekanand Medical Mission logo)
  saffron #F57C1F   deep saffron #D9580A   petal tint #FFEEDD
  royal   #1F3FA3   navy #101D5C
*/

const display = Fraunces({ subsets: ["latin"], display: "swap" });

const PdfFlipbook = dynamic(() => import("./pdf-flipbook"), {
  ssr: false,
});

type NavItem =
  | {
      icon: LucideIcon;
      title: string;
      description: string;
      href: string;
      flipbook?: boolean;
    }
  | {
      icon: LucideIcon;
      title: string;
      description: string;
      children: { title: string; href?: string }[];
    };

type Menu = {
  key: string;
  label: string;
  href: string;
  featured: { title: string; text: string };
  groups: { title: string; items: NavItem[] }[];
};

type NavigationEntry =
  | { type: "link"; key: string; label: string; href: string; cta?: boolean }
  | { type: "menu"; menu: Menu };

const navigation: NavigationEntry[] = [
  { type: "link", key: "home", label: "HOME", href: "/" },
  {
    type: "menu",
    menu: {
      key: "about",
      label: "ABOUT",
      href: "/about",
      featured: {
        title: "About SVMM",
        text: "Discover the institution, its achievements and key features.",
      },
      groups: [
        {
          title: "About SVMM",
          items: [
            {
              icon: HeartPulse,
              title: "About SVMM",
              description: "Learn about Swami Vivekanand Medical Mission.",
              href: "/about",
            },
            {
              icon: Trophy,
              title: "Achievements",
              description: "Read about the institution’s achievements.",
              href: "/about/achievements",
            },
            {
              icon: Stethoscope,
              title: "Our Key Features",
              description: "Explore the hospital's key features and services.",
              href: "/about/key-features",
            },
          ],
        },
      ],
    },
  },
  {
    type: "link",
    key: "nursing-school",
    label: "NURSING SCHOOL",
    href: "/education",
  },
  {
    type: "link",
    key: "heart-center",
    label: "HEART CENTER",
    href: "/facilities/heart-center",
  },
  {
    type: "link",
    key: "speciality",
    label: "SPECIALITY",
    href: "/departments",
  },
  { type: "link", key: "donate", label: "DONATE", href: "/donate" },
  {
    type: "link",
    key: "shiv-bhave-jeevan-seva",
    label: "SHIV BHAVE JEEVAN SEVA",
    href: "/shiv-bhave-jeev-seva",
  },
  {
    type: "menu",
    menu: {
      key: "financials",
      label: "FINANCIALS",
      href: "/financials",
      featured: {
        title: "Financials",
        text: "Access the institution's audit and annual reports.",
      },
      groups: [
        {
          title: "Reports",
          items: [
            {
              icon: FileText,
              title: "Audit Reports",
              description: "Choose an audit report by financial year.",
              children: [
                { title: "Loading audit reports..." },
              ],
            },
            {
              icon: CalendarDays,
              title: "Annual Reports",
              description: "Choose an annual report by financial year.",
              children: [
                { title: "Loading annual reports..." },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    type: "menu",
    menu: {
      key: "news-events",
      label: "NEWS & EVENTS",
      href: "/news-events",
      featured: {
        title: "News & Events",
        text: "Read the latest news, events and bulletin updates.",
      },
      groups: [
        {
          title: "Latest updates",
          items: [
            {
              icon: Newspaper,
              title: "News",
              description: "Read news published by the institution.",
              href: "/news-events/news",
            },
            {
              icon: CalendarDays,
              title: "Events",
              description: "Browse institutional events.",
              href: "/news-events/events",
            },
            {
              icon: Newspaper,
              title: "Bulletin News",
              description: "Read the institution’s bulletin news.",
              href: "/news-events/bulletin-news",
            },
          ],
        },
      ],
    },
  },
  {
    type: "menu",
    menu: {
      key: "e-magazine",
      label: "E-MAGAZINE",
      href: "/e-magazine",
      featured: {
        title: "E-Magazine",
        text: "Browse past editions of the institutional e-magazine.",
      },
      groups: [
        {
          title: "Previous editions",
          items: [
            {
              icon: BookOpen,
              title: "Magazine editions",
              description: "Browse the available institutional magazine editions.",
              children: [],
            },
          ],
        },
      ],
    },
  },
  { type: "link", key: "gallery", label: "GALLERY", href: "/gallery" },
  { type: "link", key: "contact", label: "CONTACT US", href: "/contact", cta: true },
];

/* Petal-style corners, shared with the homepage */
const leaf = "rounded-tl-[2.25rem] rounded-br-[2.25rem] rounded-tr-lg rounded-bl-lg";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function openReportPopup(event: ReactMouseEvent<HTMLAnchorElement>, href: string) {
  const popup = window.open(href, "_blank", "popup,width=1100,height=800");
  if (popup) event.preventDefault();
}

export function SiteNavigation() {
  const pathname = usePathname();
  const [desktopMenuState, setDesktopMenuState] = useState({
    pathname,
    openKey: null as string | null,
  });
  const [mobileMenuState, setMobileMenuState] = useState({
    pathname,
    isOpen: false,
    section: null as string | null,
  });
  const openKey = desktopMenuState.pathname === pathname
    ? desktopMenuState.openKey
    : null;
  const currentMobileMenuState = mobileMenuState.pathname === pathname
    ? mobileMenuState
    : { pathname, isOpen: false, section: null };
  const mobileOpen = currentMobileMenuState.isOpen;
  const mobileSection = currentMobileMenuState.section;
  const setOpenKey = useCallback((key: string | null) => {
    setDesktopMenuState({ pathname, openKey: key });
  }, [pathname]);
  const setMobileOpen = useCallback((isOpen: boolean) => {
    setMobileMenuState((current) => ({
      pathname,
      isOpen,
      section: current.pathname === pathname ? current.section : null,
    }));
  }, [pathname]);
  const setMobileSection = useCallback((section: string | null) => {
    setMobileMenuState((current) => ({
      pathname,
      isOpen: current.pathname === pathname && current.isOpen,
      section,
    }));
  }, [pathname]);
  const [flipbookFile, setFlipbookFile] = useState<string | null>(null);
  const [magazines, setMagazines] = useState<Magazine[]>([]);
  const [magazineMenuMessage, setMagazineMenuMessage] = useState("Loading magazine editions...");
  const [auditReports, setAuditReports] = useState<FinancialReport[]>([]);
  const [annualReports, setAnnualReports] = useState<FinancialReport[]>([]);
  const [financialReportsMessage, setFinancialReportsMessage] = useState("Loading financial reports...");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    listAllMagazines()
      .then((result) => {
        if (!active) return;
        setMagazines(result);
        setMagazineMenuMessage(result.length ? "" : "No magazine editions are available.");
      })
      .catch((cause: unknown) => {
        if (active) {
          setMagazineMenuMessage(cause instanceof MagazineApiError
            ? cause.message
            : "Unable to load magazine editions.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      listAllFinancialReports("audit"),
      listAllFinancialReports("annual"),
    ])
      .then(([audit, annual]) => {
        if (!active) return;
        setAuditReports(audit);
        setAnnualReports(annual);
        setFinancialReportsMessage(
          audit.length || annual.length ? "" : "No financial reports are available.",
        );
      })
      .catch((cause: unknown) => {
        if (active) {
          setFinancialReportsMessage(cause instanceof FinancialReportApiError
            ? cause.message
            : "Unable to load financial reports.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleNavigation = useMemo(() => navigation.map((entry) => {
    if (entry.type !== "menu") return entry;
    if (entry.menu.key === "financials") {
      const reportChildren = (reports: FinancialReport[], message: string) => (
        reports.length
          ? reports.map((report) => ({
            title: report.title,
            href: getFinancialReportFileUrl(report.file_url),
          }))
          : [{ title: message }]
      );
      const menuItems: NavItem[] = [
        {
          icon: FileText,
          title: "Audit Reports",
          description: "Choose an audit report by financial year.",
          children: reportChildren(
            auditReports,
            financialReportsMessage || "No audit reports are available.",
          ),
        },
        {
          icon: CalendarDays,
          title: "Annual Reports",
          description: "Choose an annual report by financial year.",
          children: reportChildren(
            annualReports,
            financialReportsMessage || "No annual reports are available.",
          ),
        },
      ];
      return {
        ...entry,
        menu: {
          ...entry.menu,
          groups: entry.menu.groups.map((group) => (
            group.title === "Reports" ? { ...group, items: menuItems } : group
          )),
        },
      };
    }
    if (entry.menu.key !== "e-magazine") return entry;
    const children = magazines.map((magazine) => ({
      title: magazine.magazine_name,
      href: getMagazinePdfUrl(magazine.pdf_file_url),
    }));
    const menuItems: NavItem[] = [{
      icon: BookOpen,
      title: "Magazine editions",
      description: "Browse the available institutional magazine editions.",
      children: children.length ? children : [{ title: magazineMenuMessage }],
    }];
    return {
      ...entry,
      menu: {
        ...entry.menu,
        groups: entry.menu.groups.map((group) => (
          group.title === "Previous editions"
            ? { ...group, items: menuItems }
            : group
        )),
      },
    };
  }), [
    magazines,
    magazineMenuMessage,
    auditReports,
    annualReports,
    financialReportsMessage,
  ]);

  const menus = useMemo(
    () => visibleNavigation.flatMap((entry) =>
      entry.type === "menu" ? [entry.menu] : [],
    ),
    [visibleNavigation],
  );

  const handleMenuItemClick = useCallback(
    (event: ReactMouseEvent<HTMLAnchorElement>, item: NavItem) => {
      if (!("flipbook" in item) || !item.flipbook) return;

      event.preventDefault();
      setFlipbookFile(item.href);
      setOpenKey(null);
      setMobileOpen(false);
      setMobileSection(null);
    },
    [setMobileOpen, setMobileSection, setOpenKey],
  );
  const closeFlipbook = useCallback(() => setFlipbookFile(null), []);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenKey(null), 140);
  }, [cancelClose, setOpenKey]);

  // Escape and outside click
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenKey(null);
        setMobileOpen(false);
      }
    }
    function onPointer(e: MouseEvent) {
      if (!(e.target as HTMLElement).closest("[data-nav-root]")) {
        setOpenKey(null);
      }
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [setMobileOpen, setOpenKey]);

  const triggerClass = (active: boolean, open: boolean) =>
    `group relative inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[10px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F] ${
      open
        ? "bg-[#101D5C] text-white"
        : active
          ? "bg-[#FFEEDD] text-[#D9580A]"
          : "text-[#101D5C] hover:bg-[#FFEEDD] hover:text-[#D9580A]"
    }`;

  return (
    <>
      {/* Desktop navigation */}
      <nav
        aria-label="Main"
        data-nav-root
        className="hidden items-center gap-1 lg:flex"
        onMouseLeave={scheduleClose}
        onMouseEnter={cancelClose}
      >
        {visibleNavigation.map((entry) => {
          if (entry.type === "link") {
            if (entry.cta) {
              return (
                <Link
                  key={entry.key}
                  href={entry.href}
                  onMouseEnter={() => setOpenKey(null)}
                  aria-current={isActive(pathname, entry.href) ? "page" : undefined}
                  className="ml-2 inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#F57C1F] to-[#E2610B] px-2 text-[10px] font-semibold text-white shadow-[0_8px_22px_rgba(245,124,31,0.4)] transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3FA3]"
                >
                  {entry.label} <ArrowUpRight size={15} />
                </Link>
              );
            }

            return (
              <Link
                key={entry.key}
                href={entry.href}
                onMouseEnter={() => setOpenKey(null)}
                aria-current={isActive(pathname, entry.href) ? "page" : undefined}
                className={triggerClass(isActive(pathname, entry.href), false)}
              >
                {entry.label}
              </Link>
            );
          }

          const { menu } = entry;
          const open = openKey === menu.key;
          return (
            <button
              key={menu.key}
              type="button"
              aria-expanded={open}
              aria-controls={`mega-${menu.key}`}
              onClick={() => setOpenKey(open ? null : menu.key)}
              onMouseEnter={() => {
                cancelClose();
                setOpenKey(menu.key);
              }}
              className={triggerClass(isActive(pathname, menu.href), open)}
            >
              {menu.label}
              <ChevronDown
                size={15}
                className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              />
            </button>
          );
        })}
      </nav>

      {/* Mega panels (anchored to the header container) */}
      {menus.map((menu) => {
        const open = openKey === menu.key;
        return (
          <div
            key={menu.key}
            id={`mega-${menu.key}`}
            data-nav-root
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            className={`absolute inset-x-4 top-full z-50 hidden pt-2 transition duration-200 sm:inset-x-6 lg:block lg:inset-x-8 ${
              open
                ? "visible translate-y-0 opacity-100"
                : "invisible -translate-y-2 opacity-0"
            }`}
          >
            <div className="grid overflow-hidden rounded-[1.75rem] border border-[#F57C1F]/20 bg-[#FFFCF8] shadow-[0_40px_90px_rgba(16,29,92,0.28)] lg:grid-cols-[340px_1fr]">
              {/* Featured side */}
              <div className="relative isolate flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1F3FA3] to-[#101D5C] p-8 text-white">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -right-24 -z-10 size-72 rounded-full border-[26px] border-[#F57C1F]/25"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-10 -z-10 size-40 rounded-full bg-[#F57C1F]/30 blur-2xl"
                />
                <div>
                  <p className={`${display.className} text-2xl font-semibold leading-tight tracking-tight`}>
                    {menu.featured.title}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-white/75">
                    {menu.featured.text}
                  </p>
                </div>
                <span className="mt-8 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[#F57C1F] px-5 text-sm font-semibold text-white">
                  Browse this section <ArrowRight size={15} />
                </span>
              </div>

              {/* Link groups */}
              <div className="p-8">
                <div className="grid gap-x-8 gap-y-6 md:grid-cols-1">
                  {menu.groups.map((group) => (
                    <div key={group.title}>
                      <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#D9580A]">
                        <span aria-hidden="true" className="h-px w-6 bg-[#F57C1F]" />
                        {group.title}
                      </p>
                      <ul
                        className={
                          menu.key === "financials"
                            ? "grid gap-2 sm:grid-cols-2"
                            : "space-y-1"
                        }
                      >
                        {group.items.map((item) => {
                          const { icon: Icon, title, description } = item;

                          if ("children" in item) {
                            return (
                              <li key={title} className="rounded-4xl p-3">
                                <div className="flex items-start gap-4">
                                  <span className={`grid size-11 shrink-0 place-items-center bg-white text-[#F57C1F] shadow-sm ring-1 ring-[#F57C1F]/25 ${leaf}`}>
                                    <Icon size={20} strokeWidth={1.8} />
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="text-[15px] font-semibold text-[#101D5C]">{title}</span>
                                    <span className="mt-0.5 block text-sm leading-5 text-[#4A5275]">{description}</span>
                                  </span>
                                </div>
                                <ul className="ml-[3.75rem] mt-2 space-y-1 border-l border-[#F57C1F]/25 pl-3">
                                  {item.children.map((child) => {
                                    const href = child.href;
                                    return (
                                      <li key={href ?? child.title}>
                                        {href ? (
                                          <a
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={(event) => openReportPopup(event, href)}
                                            tabIndex={open ? 0 : -1}
                                            className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-[#1F3FA3] hover:bg-[#FFEEDD] hover:text-[#D9580A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F57C1F]"
                                          >
                                            {child.title}
                                            <ArrowUpRight size={14} className="shrink-0" />
                                          </a>
                                        ) : (
                                          <span className="block px-2 py-1.5 text-sm text-[#4A5275]">
                                            {child.title}
                                          </span>
                                        )}
                                      </li>
                                    );
                                  })}
                                </ul>
                              </li>
                            );
                          }

                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                prefetch={!item.flipbook}
                                onClick={(event) => handleMenuItemClick(event, item)}
                                tabIndex={open ? 0 : -1}
                                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                                className={`group/item flex items-start gap-4 rounded-2xl p-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F57C1F] ${
                                  isActive(pathname, item.href)
                                    ? "bg-[#FFEEDD]"
                                    : "hover:bg-[#FFEEDD]"
                                }`}
                              >
                                <span
                                  className={`grid size-11 shrink-0 place-items-center bg-white text-[#F57C1F] shadow-sm ring-1 ring-[#F57C1F]/25 transition-colors group-hover/item:bg-gradient-to-br group-hover/item:from-[#F57C1F] group-hover/item:to-[#D9580A] group-hover/item:text-white ${leaf}`}
                                >
                                  <Icon size={20} strokeWidth={1.8} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className={`flex items-center gap-1.5 text-[15px] font-semibold ${
                                    isActive(pathname, item.href)
                                      ? "text-[#D9580A]"
                                      : "text-[#101D5C]"
                                  }`}>
                                    {title}
                                    <ArrowRight
                                      size={14}
                                      className="-translate-x-1 text-[#D9580A] opacity-0 transition group-hover/item:translate-x-0 group-hover/item:opacity-100"
                                    />
                                  </span>
                                  <span className="mt-0.5 block text-sm leading-5 text-[#4A5275]">
                                    {description}
                                  </span>
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#F57C1F]/20 pt-4 text-sm text-[#4A5275]">
                  <span>Choose an item to continue.</span>
                  {/* <span className="inline-flex items-center gap-1.5 font-semibold text-[#1F3FA3]">
                    Explore above <ArrowRight size={14} />
                  </span> */}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Mobile toggle */}
      <button
        type="button"
        data-nav-root
        aria-label={mobileOpen ? "Close menu" : "Open menu"}
        aria-expanded={mobileOpen}
        aria-controls="mobile-menu"
        onClick={() => setMobileOpen(!mobileOpen)}
        className="grid size-11 place-items-center rounded-full border border-[#F57C1F]/30 bg-white text-[#101D5C] shadow-sm transition-colors hover:bg-[#FFEEDD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F57C1F] lg:hidden"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile drawer */}
      <div
        id="mobile-menu"
        data-nav-root
        className={`absolute inset-x-0 top-full max-h-[calc(100dvh-7.5rem)] overflow-y-auto border-b border-[#F57C1F]/20 bg-[#FFFCF8] shadow-[0_30px_60px_rgba(16,29,92,0.25)] transition duration-200 lg:hidden ${
          mobileOpen ? "visible opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="space-y-2 p-4">
          {visibleNavigation.map((entry) => {
            if (entry.type === "link") {
              const active = isActive(pathname, entry.href);

              if (entry.cta) {
                return (
                  <Link
                    key={entry.key}
                    href={entry.href}
                    aria-current={active ? "page" : undefined}
                    className="mt-2 flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F57C1F] to-[#E2610B] text-sm font-semibold text-white shadow-[0_8px_22px_rgba(245,124,31,0.4)]"
                  >
                    {entry.label} <ArrowUpRight size={15} />
                  </Link>
                );
              }

              return (
                <Link
                  key={entry.key}
                  href={entry.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-14 items-center justify-between border border-[#F57C1F]/20 px-5 text-base font-semibold ${leaf} ${
                    active
                      ? "bg-[#FFEEDD] text-[#D9580A]"
                      : "bg-white text-[#101D5C]"
                  }`}
                >
                  {entry.label}
                  <ArrowRight size={16} className="text-[#D9580A]" />
                </Link>
              );
            }

            const { menu } = entry;
            const open = mobileSection === menu.key;
            const active = isActive(pathname, menu.href);
            return (
              <div key={menu.key} className={`overflow-hidden border border-[#F57C1F]/20 bg-white ${leaf}`}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setMobileSection(open ? null : menu.key)}
                  className={`flex min-h-14 w-full items-center justify-between px-5 text-left text-base font-semibold ${
                    active ? "bg-[#FFEEDD] text-[#D9580A]" : "text-[#101D5C]"
                  }`}
                >
                  {menu.label}
                  <ChevronDown
                    size={18}
                    className={`text-[#D9580A] transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>
                {open && (
                  <ul className="space-y-1 border-t border-[#F57C1F]/15 bg-[#FFF7EE] p-3">
                    {menu.groups
                      .flatMap((group) => group.items)
                      .map((item) => {
                        const Icon = item.icon;

                        if ("children" in item) {
                          return (
                            <li key={item.title} className="rounded-xl px-3 py-2">
                              <div className="flex items-center gap-3 text-sm font-semibold text-[#101D5C]">
                                <Icon size={18} className="text-[#F57C1F]" />
                                {item.title}
                              </div>
                              <ul className="ml-8 mt-1 space-y-1 border-l border-[#F57C1F]/25 pl-3">
                                {item.children.map((child) => {
                                  const href = child.href;
                                  return (
                                    <li key={href ?? child.title}>
                                      {href ? (
                                        <a
                                          href={href}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          onClick={(event) => openReportPopup(event, href)}
                                          className="flex min-h-10 items-center text-sm font-medium text-[#1F3FA3] hover:text-[#D9580A]"
                                        >
                                          {child.title}
                                        </a>
                                      ) : (
                                        <span className="flex min-h-10 items-center text-sm text-[#4A5275]">
                                          {child.title}
                                        </span>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            </li>
                          );
                        }

                        const itemActive = isActive(pathname, item.href);
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              prefetch={!item.flipbook}
                              onClick={(event) => handleMenuItemClick(event, item)}
                              aria-current={itemActive ? "page" : undefined}
                              className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${
                                itemActive
                                  ? "bg-[#FFEEDD] text-[#D9580A]"
                                  : "text-[#101D5C] hover:bg-[#FFEEDD]"
                              }`}
                            >
                              <Icon size={18} className="text-[#F57C1F]" />
                              {item.title}
                            </Link>
                          </li>
                        );
                      })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {flipbookFile && (
        <PdfFlipbook
          file={flipbookFile}
          title="January 2024 e-magazine preview"
          onClose={closeFlipbook}
        />
      )}
    </>
  );
}