import { PUBLISHED_DIRECTORY_CONTENT } from "@/constants/public-content";
import type {
  DirectoryKind,
  PublicContentRecord,
} from "@/types/public-content";

export function getPublishedContent(
  kind: DirectoryKind,
  slug: string,
): PublicContentRecord | undefined {
  return PUBLISHED_DIRECTORY_CONTENT[kind].find(
    (record) => record.slug === slug,
  );
}
