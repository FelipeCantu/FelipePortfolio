import { sanity, ALL_POSTS_QUERY, POST_BY_SLUG_QUERY, ALL_POSTS_SLUGS_QUERY } from '@/lib/sanity'
import { LOCAL_POSTS, type LocalPostSource } from './posts'
import { markdownToPortableText } from './markdown'

/** Post shape the blog components already use for Sanity posts. */
export interface BlogPost {
  _id: string
  title: string
  slug: { current: string }
  excerpt?: string
  publishedAt?: string
  _createdAt: string
  _updatedAt?: string
  mainImage?: { asset: { _id: string; url: string }; alt?: string }
  body: unknown[]
  name?: string
  authorImage?: unknown
}

// Author name + photo come from Sanity, so repo posts show the same byline as the others
const AUTHOR_QUERY = `*[_type == "post" && defined(author)] | order(coalesce(publishedAt, _createdAt) desc)[0]{
  "name": author->name,
  "authorImage": author->image
}`

function toBlogPost(p: LocalPostSource, author?: { name?: string; authorImage?: unknown } | null): BlogPost {
  return {
    _id: `local-${p.slug}`,
    title: p.title,
    slug: { current: p.slug },
    excerpt: p.excerpt,
    publishedAt: p.publishedAt,
    _createdAt: p.publishedAt,
    _updatedAt: p.publishedAt,
    mainImage: { asset: { _id: `local-${p.slug}-cover`, url: p.cover.src }, alt: p.cover.alt },
    body: markdownToPortableText(p.body, p.slug.replace(/[^a-z0-9]/gi, '').slice(0, 8)),
    name: author?.name ?? 'Felipe Cantu Jr',
    authorImage: author?.authorImage,
  }
}

async function safeFetch<T>(query: string, params: Record<string, unknown> = {}, fallback: T): Promise<T> {
  try {
    return (await sanity.fetch(query, params)) ?? fallback
  } catch {
    return fallback
  }
}

const dateOf = (p: BlogPost) => new Date(p.publishedAt ?? p._createdAt).getTime()

export async function getAllPosts(): Promise<BlogPost[]> {
  const [sanityPosts, author] = await Promise.all([
    sanity.fetch(ALL_POSTS_QUERY) as Promise<BlogPost[]>,
    safeFetch(AUTHOR_QUERY, {}, null),
  ])
  const local = LOCAL_POSTS.map((p) => toBlogPost(p, author))
  const localSlugs = new Set(local.map((p) => p.slug.current))
  return [...local, ...(sanityPosts ?? []).filter((p) => !localSlugs.has(p.slug?.current))].sort(
    (a, b) => dateOf(b) - dateOf(a)
  )
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const local = LOCAL_POSTS.find((p) => p.slug === slug)
  if (local) return toBlogPost(local, await safeFetch(AUTHOR_QUERY, {}, null))
  return sanity.fetch(POST_BY_SLUG_QUERY, { slug })
}

export async function getAllPostSlugs(): Promise<Array<{ slug: string; _updatedAt?: string }>> {
  const sanitySlugs: Array<{ slug: string; _updatedAt?: string }> = await sanity.fetch(ALL_POSTS_SLUGS_QUERY)
  const local = LOCAL_POSTS.map((p) => ({ slug: p.slug, _updatedAt: p.publishedAt }))
  const localSlugs = new Set(local.map((p) => p.slug))
  return [...local, ...(sanitySlugs ?? []).filter((p) => !localSlugs.has(p.slug))]
}
