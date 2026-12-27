"use client";

import { Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { BOOKMARKS_UPDATED_EVENT, getBookmarkedSlugs, toggleBookmark } from '@/lib/bookmarks';
import { useEffect, useState, type MouseEvent } from 'react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface BookmarkButtonProps {
  slug: string;
  variant?: 'default' | 'icon';
  className?: string;
}

export default function BookmarkButton({
  slug,
  variant = 'default',
  className,
}: BookmarkButtonProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    const sync = () => {
      setBookmarked(getBookmarkedSlugs(user?.uid).includes(slug));
    };
    sync();
    window.addEventListener(BOOKMARKS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(BOOKMARKS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [user, slug]);

  const handleToggle = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const next = toggleBookmark(user?.uid, slug);
    const isNowBookmarked = next.includes(slug);
    setBookmarked(isNowBookmarked);
    toast({
      title: isNowBookmarked ? 'Article saved' : 'Bookmark removed',
      description: isNowBookmarked
        ? 'Find it anytime under the Saved filter on the homepage.'
        : 'This article was removed from your saved list.',
    });
  };

  if (variant === 'icon') {
    return (
      <Button
        type="button"
        variant="secondary"
        size="icon"
        onClick={handleToggle}
        aria-pressed={bookmarked}
        aria-label={bookmarked ? 'Remove bookmark' : 'Save article'}
        title={bookmarked ? 'Saved' : 'Save for later'}
        className={cn(
          'h-9 w-9 rounded-full shadow-md border border-border/60 backdrop-blur-sm transition-all',
          bookmarked
            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
            : 'bg-background/90 text-foreground hover:bg-background',
          className
        )}
      >
        <Bookmark className={cn('h-4 w-4', bookmarked && 'fill-current')} />
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={bookmarked ? 'default' : 'outline'}
      size="sm"
      onClick={handleToggle}
      aria-pressed={bookmarked}
      aria-label={bookmarked ? 'Remove bookmark' : 'Save article'}
      className={className}
    >
      <Bookmark className={cn('mr-2 h-4 w-4', bookmarked && 'fill-current')} />
      {bookmarked ? 'Saved' : 'Save'}
    </Button>
  );
}
