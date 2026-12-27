const BOOKMARKS_KEY = 'minimalist-blogs-bookmarks';
export const BOOKMARKS_UPDATED_EVENT = 'minimalist-blogs-bookmarks-updated';

function getStorageKey(userId?: string | null): string {
  return `${BOOKMARKS_KEY}_${userId || 'guest'}`;
}

export function getBookmarkedSlugs(userId?: string | null): string[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((slug): slug is string => typeof slug === 'string')
      : [];
  } catch {
    return [];
  }
}

export function toggleBookmark(userId: string | null | undefined, slug: string): string[] {
  if (typeof window === 'undefined') {
    return [];
  }

  const current = getBookmarkedSlugs(userId);
  const next = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [...current, slug];

  localStorage.setItem(getStorageKey(userId), JSON.stringify(next));
  window.dispatchEvent(new Event(BOOKMARKS_UPDATED_EVENT));
  return next;
}

export function removeBookmark(slug: string, userId?: string | null): void {
  if (typeof window === 'undefined') {
    return;
  }

  const current = getBookmarkedSlugs(userId);
  if (!current.includes(slug)) {
    return;
  }

  const next = current.filter((item) => item !== slug);
  localStorage.setItem(getStorageKey(userId), JSON.stringify(next));
  window.dispatchEvent(new Event(BOOKMARKS_UPDATED_EVENT));
}

export function isBookmarked(userId: string | null | undefined, slug: string): boolean {
  return getBookmarkedSlugs(userId).includes(slug);
}
