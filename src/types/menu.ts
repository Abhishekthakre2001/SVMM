export type WebsiteMenuItem = {
  id: string;
  title: string;
  url: string;
  parentId: string | null;
  sortOrder: number;
  icon: string | null;
  isVisible: boolean;
  openInNewTab: boolean;
  children: WebsiteMenuItem[];
};
