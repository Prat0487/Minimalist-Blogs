import type { Post } from '@/types';
import Link from 'next/link';
import type { FC } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Clock, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import SafeImage from '@/components/common/SafeImage';
import BookmarkButton from '@/components/blog/BookmarkButton';
import { cn } from '@/lib/utils';

interface BlogPostCardProps {
  post: Post;
  featured?: boolean;
  isLocal?: boolean;
}

const BlogPostCard: FC<BlogPostCardProps> = ({ post, featured = false, isLocal = false }) => {
  const formattedDate = format(new Date(post.date), 'MMM d, yyyy');

  if (featured) {
    return (
      <Card className="group overflow-hidden border-border/80 bg-card shadow-sm hover:shadow-xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12">
        <div className="relative lg:col-span-7 min-h-[260px] sm:min-h-[340px] lg:min-h-[380px] overflow-hidden bg-muted">
          <Link href={`/posts/${post.slug}`} className="block w-full h-full">
            <SafeImage
              src={post.featuredImage}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </Link>
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <Badge className="bg-background/90 text-foreground border border-border/60 backdrop-blur-sm hover:bg-background">
              Featured
            </Badge>
            {isLocal && (
              <Badge variant="secondary" className="bg-primary/90 text-primary-foreground backdrop-blur-sm">
                Saved locally
              </Badge>
            )}
          </div>
          <BookmarkButton slug={post.slug} variant="icon" className="absolute top-3 right-3" />
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`/?category=${encodeURIComponent(post.category)}`}>
                <Badge variant="secondary" className="hover:bg-primary hover:text-primary-foreground transition-colors">
                  {post.category}
                </Badge>
              </Link>
              {post.tags.slice(0, 2).map((tag) => (
                <Link key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>
                  <Badge variant="outline" className="hover:border-primary hover:text-primary transition-colors">
                    {tag}
                  </Badge>
                </Link>
              ))}
            </div>

            <Link href={`/posts/${post.slug}`} className="block">
              <h2 className="font-headline text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-foreground group-hover:text-primary transition-colors">
                {post.title}
              </h2>
            </Link>

            <p className="text-muted-foreground text-base leading-relaxed line-clamp-3">
              {post.excerpt}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-border/70 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{post.author}</span>
              <span className="inline-flex items-center">
                <CalendarDays className="h-3.5 w-3.5 mr-1.5" />
                {formattedDate}
              </span>
              <span className="inline-flex items-center">
                <Clock className="h-3.5 w-3.5 mr-1.5" />
                {post.readTime}
              </span>
            </div>

            <Link
              href={`/posts/${post.slug}`}
              className="inline-flex items-center text-sm font-medium text-primary hover:text-accent transition-colors"
            >
              Read article
              <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="group overflow-hidden border-border/80 bg-card shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      <div className="relative w-full aspect-[16/10] overflow-hidden bg-muted">
        <Link href={`/posts/${post.slug}`} className="block w-full h-full">
          <SafeImage
            src={post.featuredImage}
            alt={post.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>
        {isLocal && (
          <Badge
            variant="secondary"
            className="absolute top-3 left-3 bg-primary/90 text-primary-foreground backdrop-blur-sm"
          >
            Saved locally
          </Badge>
        )}
        <BookmarkButton slug={post.slug} variant="icon" className="absolute top-3 right-3" />
      </div>

      <CardHeader className="pb-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          <Link href={`/?category=${encodeURIComponent(post.category)}`}>
            <Badge
              variant="secondary"
              className="hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              {post.category}
            </Badge>
          </Link>
          {post.tags.slice(0, 2).map((tag) => (
            <Link key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>
              <Badge
                variant="outline"
                className="text-xs font-normal hover:border-primary hover:text-primary transition-colors"
              >
                {tag}
              </Badge>
            </Link>
          ))}
        </div>
        <Link href={`/posts/${post.slug}`} className="block">
          <CardTitle
            className={cn(
              'font-headline text-xl leading-snug tracking-tight group-hover:text-primary transition-colors'
            )}
          >
            {post.title}
          </CardTitle>
        </Link>
      </CardHeader>

      <CardContent className="flex-grow pt-0">
        <CardDescription className="text-sm leading-relaxed text-muted-foreground line-clamp-3">
          {post.excerpt}
        </CardDescription>
      </CardContent>

      <CardFooter className="pt-3 border-t border-border/60 text-xs text-muted-foreground flex flex-wrap justify-between gap-x-4 gap-y-1 items-center">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center">
            <CalendarDays className="h-3.5 w-3.5 mr-1.5" />
            {formattedDate}
          </span>
          <span className="inline-flex items-center">
            <Clock className="h-3.5 w-3.5 mr-1.5" />
            {post.readTime}
          </span>
        </div>
        <Link
          href={`/posts/${post.slug}`}
          className="text-primary font-medium inline-flex items-center opacity-80 group-hover:opacity-100 transition-opacity"
          aria-label={`Read ${post.title}`}
        >
          Read
          <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </CardFooter>
    </Card>
  );
};

export default BlogPostCard;
