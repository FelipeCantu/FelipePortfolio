import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPostBySlug, getAllPostSlugs } from '@/lib/blog'
import SinglePostContent from '@/components/SinglePostContent'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const posts = await getAllPostSlugs()
  return posts.map((p) => ({ slug: p.slug }))
}

export const revalidate = 3600

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) return { title: 'Post Not Found' }

  const firstBlock = (post.body as Array<{ _type: string; style?: string; children?: Array<{ _type: string; text: string }> }> | undefined)?.find(
    (b) => b._type === 'block' && (b.style ?? 'normal') === 'normal'
  )
  const bodyText =
    firstBlock?.children
      ?.filter((c) => c._type === 'span')
      .map((c) => c.text)
      .join('') ?? ''

  const description =
    post.excerpt ?? (bodyText ? bodyText.slice(0, 155) : `Read "${post.title}" by Felipe Cantu Jr.`)

  return {
    title: post.title,
    description,
    alternates: { canonical: `https://felipecantujr.com/post/${slug}` },
    openGraph: {
      type: 'article',
      title: `${post.title} | Felipe Cantu Jr`,
      description,
      url: `https://felipecantujr.com/post/${slug}`,
      images: post.mainImage?.asset?.url ? [{ url: post.mainImage.asset.url, alt: post.mainImage.alt ?? post.title }] : [],
      publishedTime: post.publishedAt ?? post._createdAt,
    },
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()
  return <SinglePostContent post={post} slug={slug} />
}
