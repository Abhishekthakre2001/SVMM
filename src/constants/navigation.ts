import type { AdminNavigationGroup } from "@/types/navigation";

export const ADMIN_NAVIGATION_GROUPS: AdminNavigationGroup[] = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: "dashboard" }],
  },
  {
    title: "Website content",
    items: [
      { href: "/admin/pages", label: "Pages", icon: "pages" },
      { href: "/admin/menus", label: "Menus", icon: "menus" },
      { href: "/admin/departments", label: "Departments", icon: "departments" },
      { href: "/admin/treatments", label: "Treatments", icon: "treatments" },
      { href: "/admin/services", label: "Services", icon: "services" },
      { href: "/admin/doctors", label: "Doctors", icon: "doctors" },
      { href: "/admin/facilities", label: "Facilities", icon: "facilities" },
      { href: "/admin/research", label: "Research & education", icon: "research" },
    ],
  },
  {
    title: "Communications",
    items: [
      { href: "/admin/news", label: "News", icon: "news" },
      { href: "/admin/events", label: "Events", icon: "events" },
      { href: "/admin/gallery", label: "Gallery", icon: "gallery" },
      { href: "/admin/banners", label: "Banners", icon: "banners" },
      { href: "/admin/media", label: "Media", icon: "media" },
      { href: "/admin/inquiries", label: "Inquiries", icon: "inquiries" },
      { href: "/admin/careers", label: "Careers", icon: "careers" },
    ],
  },
  {
    title: "Administration",
    items: [
      { href: "/admin/users", label: "Users & access", icon: "users" },
      { href: "/admin/settings", label: "Website settings", icon: "settings" },
    ],
  },
];
