import type { Post } from '@/types';
import { Badge } from '@/components/ui/badge';
import SocialShareButtons from '@/components/blog/SocialShareButtons';
import AiSummary from '@/components/blog/AiSummary';
import ReadingProgress from '@/components/blog/ReadingProgress';
import RelatedPosts from '@/components/blog/RelatedPosts';
import BookmarkButton from '@/components/blog/BookmarkButton';
import BackToTop from '@/components/blog/BackToTop';
import LocalPostActions from '@/components/blog/LocalPostActions';
import SafeImage from '@/components/common/SafeImage';
import { CalendarDays, UserCircle, Clock, ArrowLeft, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { stripHtml } from '@/lib/posts';
import { sanitizePostHtml } from '@/lib/sanitize';

interface PostArticleProps {
  post: Post;
  relatedPosts: Post[];
  prevPost?: Post | null;
  nextPost?: Post | null;
  siteUrl?: string;
  aiSummariesEnabled?: boolean;
}

export default function PostArticle({
  post,
  relatedPosts,
  prevPost = null,
  nextPost = null,
  siteUrl,
  aiSummariesEnabled = false,
}: PostArticleProps) {
  const resolvedSiteUrl = siteUrl || process.env.NEXT_PUBLIC_SITE_URL || '';
  const postUrl = resolvedSiteUrl ? `${resolvedSiteUrl}/posts/${post.slug}` : `/posts/${post.slug}`;
  const textContentForSummary = stripHtml(post.content);
  const safeHtml = sanitizePostHtml(post.content);

  return (
    <>
      <ReadingProgress />
      <article className="max-w-3xl mx-auto py-4 sm:py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Button variant="ghost" size="sm" asChild className="px-2 -ml-2 text-muted-foreground hover:text-foreground">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              All articles
            </Link>
          </Button>
          <BookmarkButton slug={post.slug} />
        </div>

        <LocalPostActions slug={post.slug} title={post.title} />

        <header className="mb-8">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Link href={`/?category=${encodeURIComponent(post.category)}`}>
              <Badge
                variant="secondary"
                className="text-xs sm:text-sm hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {post.category}
              </Badge>
            </Link>
            {post.tags.map((tag) => (
              <Link key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>
                <Badge
                  variant="outline"
                  className="text-xs font-normal hover:border-primary hover:text-primary transition-colors"
                >
                  #{tag}
                </Badge>
              </Link>
            ))}
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-headline font-bold mb-4 leading-[1.15] tracking-tight text-foreground">
            {post.title}
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed mb-6">
            {post.excerpt}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground border-y border-border/70 py-3">
            <div className="flex items-center font-medium text-foreground">
              <UserCircle className="h-4 w-4 mr-1.5 text-primary" />
              {post.author}
            </div>
            <div className="flex items-center">
              <CalendarDays className="h-4 w-4 mr-1.5" />
              {format(new Date(post.date), 'MMMM d, yyyy')}
            </div>
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-1.5" />
              {post.readTime}
            </div>
          </div>
        </header>

        {post.featuredImage && (
          <div className="relative w-full aspect-[16/9] mb-10 rounded-xl overflow-hidden shadow-md bg-muted">
            <SafeImage
              src={post.featuredImage}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        <div
          className="article-prose max-w-[68ch] mx-auto text-[1.0625rem] sm:text-[1.125rem]"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />

        <div className="max-w-[68ch] mx-auto">
          <AiSummary blogPostContent={textContentForSummary} enabled={aiSummariesEnabled} />

          <div className="mt-12 pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
            <SocialShareButtons url={postUrl} title={post.title} />
            <BookmarkButton slug={post.slug} />
          </div>
        </div>

        {(prevPost || nextPost) && (
          <nav
            aria-label="Article navigation"
            className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-border/70"
          >
            {prevPost ? (
              <Link
                href={`/posts/${prevPost.slug}`}
                className="group rounded-xl border border-border/80 bg-card p-4 hover:border-primary/50 hover:shadow-sm transition-all"
              >
                <span className="text-xs text-muted-foreground inline-flex items-center mb-1">
                  <ArrowLeft className="mr-1 h-3 w-3 transition-transform group-hover:-translate-x-0.5" />
                  Previous
                </span>
                <p className="font-headline font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                  {prevPost.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
            {nextPost && (
              <Link
                href={`/posts/${nextPost.slug}`}
                className="group rounded-xl border border-border/80 bg-card p-4 sm:text-right hover:border-primary/50 hover:shadow-sm transition-all"
              >
                <span className="text-xs text-muted-foreground inline-flex items-center justify-end w-full mb-1">
                  Next
                  <ArrowRight className="ml-1 h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
                <p className="font-headline font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                  {nextPost.title}
                </p>
              </Link>
            )}
          </nav>
        )}

        <RelatedPosts posts={relatedPosts} />
      </article>
      <BackToTop />
    </>
  );
}
