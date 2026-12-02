export type AdminNavigationIcon =
  | "dashboard"
  | "pages"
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
  | "careers"
  | "users"
  | "settings";

export type AdminNavigationItem = {
  href: string;
  label: string;
  icon: AdminNavigationIcon;
};

export type AdminNavigationGroup = {
  title: string;
  items: AdminNavigationItem[];
};
