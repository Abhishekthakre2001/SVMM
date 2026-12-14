import type { AdminNavigationGroup } from "@/types/navigation";

export const ADMIN_NAVIGATION_GROUPS: AdminNavigationGroup[] = [
  // {
  //   title: "Overview",
  //   items: [{ href: "/admin", label: "Dashboard", icon: "dashboard" }],
  // },
  {
    title: "Website content",
    items: [
      { href: "/admin", label: "Dashboard", icon: "dashboard" },
      { href: "/admin/highlights", label: "Homepage highlights", icon: "highlights" },
      { href: "/admin/departments", label: "Departments", icon: "departments" },
      { href: "/admin/doctors", label: "Doctors", icon: "doctors" },
      { href: "/admin/magazines", label: "Magazines", icon: "magazines" },
      { href: "/admin/audit-reports", label: "Audit Reports", icon: "auditReports" },
      { href: "/admin/annual-reports", label: "Annual Reports", icon: "annualReports" },
      { href: "/admin/news", label: "News", icon: "news" },
      { href: "/admin/events", label: "Events", icon: "events" },
      { href: "/admin/bulletins", label: "Bulletins", icon: "bulletins" },
      { href: "/admin/gallery", label: "Image Gallery", icon: "gallery" },
      { href: "/admin/gallery-videos", label: "Video Gallery", icon: "galleryVideos" },
      { href: "/admin/gallery-categories", label: "Gallery Categories", icon: "galleryCategories" },
      { href: "/admin/inquiries", label: "Inquiries", icon: "inquiries" },
      { href: "/admin/donations", label: "Donations", icon: "donations" },
      { href: "/admin/shiv_bhave_jeevan_seva", label: "Shiv Bhave Jeevan Seva", icon: "jeevanSeva" },
    ],
  },

  // {
  //   title: "Administration",
  //   items: [
  //     { href: "/admin/users", label: "Users & access", icon: "users" },
  //   ],
  // },
];
