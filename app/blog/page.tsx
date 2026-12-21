import type { Metadata } from 'next'
import { getAllPosts } from '@/lib/blog'
import BlogGrid, { type SanityPost } from '@/components/BlogGrid'

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Website guides for Oklahoma City bands, restaurants and small businesses, plus articles on web development, by web designer Felipe Cantu Jr.',
  alternates: { canonical: 'https://felipecantujr.com/blog' },
  openGraph: {
    title: 'Blog | Felipe Cantu Jr',
    description: 'Website guides for OKC bands, restaurants and small businesses, plus web development articles.',
    url: 'https://felipecantujr.com/blog',
    images: [{ url: '/images/felipe.jpg' }],
  },
}

export const revalidate = 3600 // revalidate every hour

export default async function BlogPage() {
  const posts = await getAllPosts()
  return <BlogGrid posts={posts as SanityPost[]} />
}
