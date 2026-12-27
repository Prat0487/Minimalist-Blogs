"use client";

import { useState, useEffect, useMemo } from 'react';
import BlogPostCard from '@/components/blog/BlogPostCard';
import PostGridSkeleton from '@/components/blog/PostGridSkeleton';
import { getAllPosts, stripHtml } from '@/lib/posts';
import { BOOKMARKS_UPDATED_EVENT, getBookmarkedSlugs } from '@/lib/bookmarks';
import { filterPostsByInterests } from '@/lib/interests';
import { getCustomPosts, POSTS_UPDATED_EVENT } from '@/lib/post-storage';
import type { Post } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { AlertCircle, Bookmark, Info, PenLine, X } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRouter, useSearchParams } from 'next/navigation';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

type FeedMode = 'all' | 'recommended' | 'bookmarks';

export default function HomePageContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [userInterests, setUserInterests] = useState<string[]>([]);
  const [isLoadingInterests, setIsLoadingInterests] = useState(true);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [localSlugs, setLocalSlugs] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [feedMode, setFeedMode] = useState<FeedMode>('all');
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState<string[]>([]);

  const currentSearchParams = useSearchParams();
  const queryFromUrl = currentSearchParams.get('q');
  const categoryFromUrl = currentSearchParams.get('category');
  const tagFromUrl = currentSearchParams.get('tag');
  const viewFromUrl = currentSearchParams.get('view');
  const query = queryFromUrl?.toLowerCase() || '';

  useEffect(() => {
    const refreshPosts = () => {
      setAllPosts(getAllPosts());
      setLocalSlugs(new Set(getCustomPosts().map((p) => p.slug)));
    };
    refreshPosts();
    window.addEventListener('storage', refreshPosts);
    window.addEventListener(POSTS_UPDATED_EVENT, refreshPosts);
    return () => {
      window.removeEventListener('storage', refreshPosts);
      window.removeEventListener(POSTS_UPDATED_EVENT, refreshPosts);
    };
  }, []);

  useEffect(() => {
    if (categoryFromUrl) {
      setSelectedCategory(categoryFromUrl);
      setFeedMode('all');
    } else {
      setSelectedCategory(null);
    }
    setSelectedTag(tagFromUrl || null);
    if (viewFromUrl === 'saved') {
      setFeedMode('bookmarks');
    }
  }, [categoryFromUrl, tagFromUrl, viewFromUrl]);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    const syncBookmarks = () => setBookmarkedSlugs(getBookmarkedSlugs(user?.uid));
    syncBookmarks();

    if (user) {
      const savedInterestsRaw = localStorage.getItem(`userInterests_${user.uid}`);
      if (savedInterestsRaw) {
        try {
          const savedInterests = JSON.parse(savedInterestsRaw);
          if (Array.isArray(savedInterests) && savedInterests.every((item) => typeof item === 'string')) {
            setUserInterests(savedInterests);
            if (!categoryFromUrl && !tagFromUrl && !viewFromUrl && !queryFromUrl) {
              setFeedMode(savedInterests.length > 0 ? 'recommended' : 'all');
            }
          }
        } catch (error) {
          console.error('Error parsing saved interests from localStorage:', error);
          setUserInterests([]);
        }
      } else {
        setUserInterests([]);
      }
    } else {
      setUserInterests([]);
      if (feedMode === 'recommended') {
        setFeedMode('all');
      }
    }

    setIsLoadingInterests(false);
    window.addEventListener(BOOKMARKS_UPDATED_EVENT, syncBookmarks);
    window.addEventListener('storage', syncBookmarks);
    return () => {
      window.removeEventListener(BOOKMARKS_UPDATED_EVENT, syncBookmarks);
      window.removeEventListener('storage', syncBookmarks);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const post of allPosts) {
      map.set(post.category, (map.get(post.category) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [allPosts]);

  const hasActiveFilter = Boolean(query || selectedCategory || selectedTag || feedMode !== 'all');

  const clearAllFilters = () => {
    setSelectedCategory(null);
    setSelectedTag(null);
    setFeedMode('all');
    if (queryFromUrl || categoryFromUrl || tagFromUrl || viewFromUrl) {
      router.push('/');
    }
  };

  const handleCategoryClick = (category: string) => {
    const next = selectedCategory === category ? null : category;
    setSelectedCategory(next);
    if (feedMode === 'bookmarks') {
      setFeedMode('all');
    }
    const params = new URLSearchParams(currentSearchParams.toString());
    params.delete('view');
    if (next) {
      params.set('category', next);
    } else {
      params.delete('category');
    }
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : '/', { scroll: false });
  };

  const filteredPosts = useMemo(() => {
    if (isLoadingInterests || authLoading) {
      return [];
    }

    let postsToFilter = allPosts;

    if (feedMode === 'recommended' && user && userInterests.length > 0) {
      postsToFilter = filterPostsByInterests(postsToFilter, userInterests);
    }

    if (feedMode === 'bookmarks') {
      postsToFilter = postsToFilter.filter((post) => bookmarkedSlugs.includes(post.slug));
    }

    if (selectedCategory) {
      postsToFilter = postsToFilter.filter((post) => post.category === selectedCategory);
    }

    if (selectedTag) {
      const normalized = selectedTag.toLowerCase();
      postsToFilter = postsToFilter.filter((post) =>
        post.tags.some((t) => t.toLowerCase() === normalized)
      );
    }

    if (query) {
      return postsToFilter.filter(
        (post) =>
          post.title.toLowerCase().includes(query) ||
          post.excerpt.toLowerCase().includes(query) ||
          stripHtml(post.content).toLowerCase().includes(query) ||
          post.category.toLowerCase().includes(query) ||
          post.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    return postsToFilter;
  }, [
    allPosts,
    query,
    userInterests,
    user,
    isLoadingInterests,
    authLoading,
    selectedCategory,
    selectedTag,
    feedMode,
    bookmarkedSlugs,
  ]);

  const getHomePageTitle = () => {
    if (query) return `Results for "${queryFromUrl}"`;
    if (feedMode === 'bookmarks') return 'Saved Articles';
    if (selectedTag) return `Tagged "${selectedTag}"`;
    if (selectedCategory) return selectedCategory;
    if (feedMode === 'recommended' && user && userInterests.length > 0) return 'Recommended for You';
    return 'Calm thoughts for intentional living';
  };

  const noInterestsSelected = user && userInterests.length === 0 && !hasActiveFilter;
  const showRecommendedToggle = user && userInterests.length > 0 && !query && !selectedTag;

  if (isLoadingInterests || authLoading) {
    return (
      <div className="space-y-10">
        <div className="text-center space-y-3 py-4">
          <h1 className="text-3xl sm:text-5xl font-headline font-bold tracking-tight">
            Calm thoughts for intentional living
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Essays on minimalism, mindfulness, and reclaiming your focus.
          </p>
        </div>
        <PostGridSkeleton showFeatured count={2} />
      </div>
    );
  }

  const showFeaturedLayout = !hasActiveFilter && filteredPosts.length >= 2;
  const [leadPost, ...restPosts] = filteredPosts;

  return (
    <div className="space-y-10">
      <section aria-labelledby="articles-title">
        <div className="text-center py-4 sm:py-6 mb-4 space-y-3">
          <h1
            id="articles-title"
            className="text-3xl sm:text-5xl font-headline font-bold tracking-tight text-foreground max-w-3xl mx-auto leading-[1.15]"
          >
            {getHomePageTitle()}
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto">
            {hasActiveFilter
              ? `${filteredPosts.length} article${filteredPosts.length === 1 ? '' : 's'} matching your view.`
              : 'Thoughtful essays on minimalism, mindfulness, and intentional living.'}
          </p>
        </div>

        {noInterestsSelected && (
          <Alert className="mb-6 max-w-2xl mx-auto border-primary/25 bg-primary/5">
            <Info className="h-4 w-4 text-primary" />
            <AlertTitle className="font-headline text-foreground">Personalize Your Feed</AlertTitle>
            <AlertDescription className="text-muted-foreground">
              Choose topics you care about in{' '}
              <Link href="/profile/interests" className="font-medium text-primary underline underline-offset-4">
                My Interests
              </Link>{' '}
              to get tailored recommendations.
            </AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col gap-4 mb-8">
          {showRecommendedToggle && (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-border/80 bg-card px-4 py-3 max-w-2xl mx-auto w-full">
              <div className="flex items-center justify-center gap-3">
                <Label htmlFor="feed-mode" className="text-sm font-medium">
                  {feedMode === 'recommended' ? 'Showing your recommendations' : 'Showing all articles'}
                </Label>
                <Switch
                  id="feed-mode"
                  checked={feedMode === 'recommended'}
                  onCheckedChange={(checked) => setFeedMode(checked ? 'recommended' : 'all')}
                  aria-label="Toggle between all articles and recommendations"
                />
              </div>
              {feedMode === 'recommended' && (
                <div className="flex flex-wrap justify-center gap-1.5">
                  {userInterests.map((interest) => (
                    <Badge key={interest} variant="secondary" className="text-xs">
                      {interest}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={feedMode === 'all' && !selectedCategory && !selectedTag ? 'default' : 'outline'}
              onClick={clearAllFilters}
              className="rounded-full"
            >
              All ({allPosts.length})
            </Button>

            <Button
              type="button"
              size="sm"
              variant={feedMode === 'bookmarks' ? 'default' : 'outline'}
              onClick={() => {
                const next = feedMode === 'bookmarks' ? 'all' : 'bookmarks';
                setFeedMode(next);
                setSelectedCategory(null);
                setSelectedTag(null);
                router.push(next === 'bookmarks' ? '/?view=saved' : '/', { scroll: false });
              }}
              className="rounded-full"
            >
              <Bookmark className="mr-1.5 h-3.5 w-3.5" />
              Saved ({bookmarkedSlugs.length})
            </Button>

            {categoryCounts.map(([category, count]) => (
              <Button
                key={category}
                type="button"
                size="sm"
                variant={selectedCategory === category ? 'default' : 'outline'}
                onClick={() => handleCategoryClick(category)}
                className="rounded-full"
              >
                {category}
                <span className="ml-1.5 opacity-70 text-xs">{count}</span>
              </Button>
            ))}
          </div>

          {(selectedTag || query) && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {selectedTag && (
                <Badge variant="secondary" className="pl-3 pr-1.5 py-1 gap-1.5">
                  Tag: {selectedTag}
                  <button
                    type="button"
                    onClick={() => {
                      const params = new URLSearchParams(currentSearchParams.toString());
                      params.delete('tag');
                      const qs = params.toString();
                      router.push(qs ? `/?${qs}` : '/', { scroll: false });
                    }}
                    aria-label="Clear tag filter"
                    className="rounded-full hover:bg-muted p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {query && (
                <Badge variant="secondary" className="pl-3 pr-1.5 py-1 gap-1.5">
                  Search: &quot;{queryFromUrl}&quot;
                  <button
                    type="button"
                    onClick={() => {
                      const params = new URLSearchParams(currentSearchParams.toString());
                      params.delete('q');
                      const qs = params.toString();
                      router.push(qs ? `/?${qs}` : '/', { scroll: false });
                    }}
                    aria-label="Clear search query"
                    className="rounded-full hover:bg-muted p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              <Button type="button" variant="ghost" size="sm" onClick={clearAllFilters} className="text-xs h-7">
                Clear all
              </Button>
            </div>
          )}
        </div>

        {filteredPosts.length > 0 ? (
          showFeaturedLayout && leadPost ? (
            <div className="space-y-8">
              <BlogPostCard post={leadPost} featured isLocal={localSlugs.has(leadPost.slug)} />
              {restPosts.length > 0 && (
                <div
                  className={
                    restPosts.length === 2
                      ? 'grid grid-cols-1 md:grid-cols-2 gap-8'
                      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'
                  }
                >
                  {restPosts.map((post) => (
                    <BlogPostCard key={post.slug} post={post} isLocal={localSlugs.has(post.slug)} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div
              className={
                filteredPosts.length === 1
                  ? 'max-w-xl mx-auto'
                  : filteredPosts.length === 2
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-8'
                    : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'
              }
            >
              {filteredPosts.map((post) => (
                <BlogPostCard key={post.slug} post={post} isLocal={localSlugs.has(post.slug)} />
              ))}
            </div>
          )
        ) : (
          <div className="text-center text-muted-foreground py-16 rounded-xl border border-dashed border-border bg-card/50 max-w-xl mx-auto px-6">
            {query ? (
              <div className="space-y-4">
                <p className="text-lg text-foreground font-medium">
                  No articles match &quot;{queryFromUrl}&quot;
                </p>
                <p className="text-sm">Try another keyword or clear your filters to browse all articles.</p>
                <Button variant="outline" onClick={clearAllFilters}>
                  Show All Articles
                </Button>
              </div>
            ) : feedMode === 'bookmarks' ? (
              <div className="flex flex-col items-center space-y-4">
                <Bookmark className="h-10 w-10 text-primary" />
                <p className="text-lg text-foreground font-medium">No saved articles yet</p>
                <p className="text-sm">
                  Tap the bookmark icon on any article card to save it for quiet reading later.
                </p>
                <Button variant="outline" onClick={clearAllFilters}>
                  Browse Articles
                </Button>
              </div>
            ) : feedMode === 'recommended' && user && userInterests.length > 0 ? (
              <div className="flex flex-col items-center space-y-4">
                <AlertCircle className="h-10 w-10 text-primary" />
                <p className="text-lg text-foreground font-medium">No articles match those topics yet</p>
                <p className="text-sm">Switch to all articles or update your interests to see available posts.</p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Button variant="outline" onClick={() => setFeedMode('all')}>
                    Show All Articles
                  </Button>
                  <Button asChild>
                    <Link href="/profile/interests">Adjust Interests</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4">
                <PenLine className="h-10 w-10 text-primary" />
                <p className="text-lg text-foreground font-medium">No posts found</p>
                <Button asChild>
                  <Link href="/posts/new">Write the first post</Link>
                </Button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
