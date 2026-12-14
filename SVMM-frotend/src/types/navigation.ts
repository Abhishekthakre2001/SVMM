export type AdminNavigationIcon =
  | "dashboard"
  | "pages"
  | "highlights"
  | "menus"
  | "departments"
  | "treatments"
  | "services"
  | "doctors"
  | "facilities"
  | "research"
  | "magazines"
  | "auditReports"
  | "annualReports"
  | "news"
  | "events"
  | "bulletins"
  | "gallery"
  | "galleryVideos"
  | "galleryCategories"
  | "banners"
  | "media"
  | "inquiries"
  | "donations"
  | "careers"
  | "users"
  | "settings"
  | "jeevanSeva";

export type AdminNavigationItem = {
  href: string;
  label: string;
  icon: AdminNavigationIcon;
};

export type AdminNavigationGroup = {
  title: string;
  items: AdminNavigationItem[];
};
