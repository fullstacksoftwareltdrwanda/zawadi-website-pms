import { revalidateTag } from 'next/cache'

export const CACHE_TAGS = {
  settings: 'cms-settings',
  navigation: 'cms-navigation',
  pages: 'cms-pages',
  locations: 'cms-locations',
  properties: 'cms-properties',
  developments: 'cms-developments',
  services: 'cms-services',
  team: 'cms-team',
  testimonials: 'cms-testimonials',
  posts: 'cms-posts',
  faqs: 'cms-faqs',
} as const

export function safeRevalidateTags(...tags: string[]) {
  for (const tag of tags) {
    try {
      revalidateTag(tag)
    } catch {
      // No-op outside Next.js server request/runtime context (e.g., CLI seed or unit tests)
    }
  }
}
