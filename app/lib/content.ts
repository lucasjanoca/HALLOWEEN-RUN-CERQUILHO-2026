export const CONTENT_KINDS = ['banner', 'photo', 'sponsor'] as const;

export type ContentKind = (typeof CONTENT_KINDS)[number];

export type ManagedContentItem = {
  id: string;
  kind: ContentKind;
  slug: string;
  title: string;
  eyebrow: string | null;
  description: string | null;
  imageUrl: string;
  linkUrl: string | null;
  ctaLabel: string | null;
  altText: string;
  position: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export function isContentKind(value: unknown): value is ContentKind {
  return CONTENT_KINDS.includes(value as ContentKind);
}
