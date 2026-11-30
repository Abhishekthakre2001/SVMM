export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export type DirectoryKind =
  | "departments"
  | "treatments"
  | "doctors"
  | "facilities"
  | "news"
  | "events"
  | "careers"
  | "photos"
  | "videos";

export type DirectoryPageConfig = {
  kind: DirectoryKind;
  title: string;
  eyebrow: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
  href: string;
};

export type PublicContentRecord = {
  slug: string;
  title: string;
  summary: string;
  image?: string;
};
