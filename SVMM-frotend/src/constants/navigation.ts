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
      { href: "/admin/magazines", label: "Magazines", icon: "magazines" },
      { href: "/admin/audit-reports", label: "Audit Reports", icon: "auditReports" },
      { href: "/admin/annual-reports", label: "Annual Reports", icon: "annualReports" },
    ],
  },
  {
    title: "Communications",
    items: [
      { href: "/admin/news", label: "News", icon: "news" },
      { href: "/admin/events", label: "Events", icon: "events" },
      { href: "/admin/bulletins", label: "Bulletins", icon: "bulletins" },
      { href: "/admin/gallery", label: "Image Gallery", icon: "gallery" },
      { href: "/admin/gallery-videos", label: "Video Gallery", icon: "galleryVideos" },
      { href: "/admin/gallery-categories", label: "Gallery Categories", icon: "galleryCategories" },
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
