import type { Post } from '@/types';
import { getCustomPostBySlug, getCustomPosts } from '@/lib/post-storage';

export const EDITORIAL_COVER_PRESETS = [
  { label: 'Calm Workspace', path: '/images/minimalism-workspace.jpg' },
  { label: 'Mindful Morning', path: '/images/mindful-morning.jpg' },
  { label: 'Quiet Reading Nook', path: '/images/saying-no-boundaries.jpg' },
];

const mockPosts: Post[] = [
  {
    slug: 'journey-into-minimalism',
    title: 'My Journey into the World of Minimalism',
    content: `
<p>It all started with a cluttered desk and an even more cluttered mind. I realized that the excess around me was reflecting the chaos within. Minimalism wasn't just about owning fewer things; it was about making room for more life, more peace, and more focus.</p>
<p>The first step was the hardest: letting go. I donated bags of clothes I hadn't worn in years, books I'd never read again, and countless knick-knacks that served no purpose other than collecting dust. Each item removed felt like a weight lifted.</p>
<h2>The Digital Declutter</h2>
<p>Physical decluttering was only half the battle. My digital life was equally chaotic: unending notifications, a desktop littered with files, and an inbox overflowing with unread emails. Applying minimalist principles here meant unsubscribing aggressively, organizing files into a simple system, and turning off most notifications.</p>
<blockquote><p>Minimalism is not the lack of something. It is simply the perfect amount of something.</p></blockquote>
<p>The transformation has been profound. My home is calmer, my mind clearer, and my days more intentional. This journey is ongoing, but the rewards are already immeasurable.</p>
    `,
    excerpt: 'Discover how embracing minimalism can declutter not just your space, but also your mind, leading to a more focused and peaceful life.',
    featuredImage: '/images/minimalism-workspace.jpg',
    author: 'Jane Doe',
    date: '2024-07-15T10:00:00Z',
    category: 'Lifestyle',
    tags: ['Minimalism', 'Personal Growth', 'Simplicity'],
    readTime: '4 min read',
  },
  {
    slug: 'mindful-mornings',
    title: 'Crafting Mindful Mornings: A Guide to Starting Your Day with Intention',
    content: `
<p>How you start your morning can set the tone for your entire day. Instead of rushing through a chaotic routine, imagine beginning with peace, presence, and purpose. That's the power of a mindful morning.</p>
<h2>Five Quiet Anchors</h2>
<p>My own mindful morning ritual involves a few simple elements that take less than thirty minutes together:</p>
<ul>
  <li><strong>Hydration:</strong> A glass of water first thing before coffee or messages.</li>
  <li><strong>Meditation:</strong> Just 10 minutes of quiet stillness.</li>
  <li><strong>Movement:</strong> Gentle stretching or a short unhurried walk.</li>
  <li><strong>Gratitude:</strong> Noting down three things I'm thankful for.</li>
  <li><strong>No Screens:</strong> Avoiding my phone for the first hour.</li>
</ul>
<p>These simple practices have transformed my days from reactive to proactive, from stressful to serene. It's not about adding more to your to-do list, but about cultivating a state of being that supports you throughout the day.</p>
    `,
    excerpt: 'Learn how to transform your mornings from chaotic to calm with simple, intentional practices that pave the way for a more productive and peaceful day.',
    featuredImage: '/images/mindful-morning.jpg',
    author: 'John Smith',
    date: '2024-07-22T09:00:00Z',
    category: 'Well-being',
    tags: ['Mindfulness', 'Routine', 'Productivity', 'Self-care'],
    readTime: '3 min read',
  },
  {
    slug: 'the-art-of-saying-no',
    title: 'The Subtle Art of Saying No: Reclaiming Your Time and Energy',
    content: `
<p>In a world that constantly demands our attention, "yes" can feel like the default answer. But every "yes" to something is a "no" to something else — often our own priorities, well-being, or peace of mind.</p>
<h2>Why We Struggle to Say No</h2>
<p>Fear of disappointing others, missing out, or appearing unhelpful often drives us to overcommit. However, learning to say "no" gracefully is a crucial skill for maintaining boundaries and protecting our most valuable resources: time and energy.</p>
<h2>Practical Ways to Decline Kindly</h2>
<ol>
  <li><strong>Be direct and brief:</strong> A simple "I can't take that on right now" is often enough.</li>
  <li><strong>Offer an alternative (if you want):</strong> "I can't do X, but I could help with Y."</li>
  <li><strong>Don't over-apologize:</strong> You have the right to manage your commitments.</li>
  <li><strong>Buy time:</strong> "Let me check my schedule and get back to you."</li>
</ol>
<blockquote><p>Protecting your calendar is protecting the life you actually want to live.</p></blockquote>
<p>Mastering the art of saying no is not about being negative; it's about being intentional with your commitments, allowing you to say a more powerful "yes" to the things that truly matter.</p>
    `,
    excerpt: 'Explore the importance of setting boundaries and learn practical strategies for saying "no" to reclaim your time and energy for what truly matters.',
    featuredImage: '/images/saying-no-boundaries.jpg',
    author: 'Alice Brown',
    date: '2024-07-29T11:00:00Z',
    category: 'Productivity',
    tags: ['Boundaries', 'Time Management', 'Self-respect'],
    readTime: '4 min read',
  },
];

function sortPosts(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function mergePosts(posts: Post[]): Post[] {
  const bySlug = new Map<string, Post>();
  for (const post of posts) {
    bySlug.set(post.slug, post);
  }
  return sortPosts(Array.from(bySlug.values()));
}

export const getBuiltInPosts = (): Post[] => sortPosts(mockPosts);

export const getAllPosts = (): Post[] => {
  return mergePosts([...mockPosts, ...getCustomPosts()]);
};

export const getPostBySlug = (slug: string): Post | undefined => {
  return getCustomPostBySlug(slug) ?? mockPosts.find((post) => post.slug === slug);
};

export const isBuiltInPost = (slug: string): boolean => {
  return mockPosts.some((post) => post.slug === slug);
};

export const getCategories = (): string[] => {
  const categories = new Set(getAllPosts().map((post) => post.category));
  return Array.from(categories).sort();
};

export const getRelatedPosts = (post: Post, limit = 2): Post[] => {
  return getAllPosts()
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => {
      const sharedTags = candidate.tags.filter((tag) => post.tags.includes(tag)).length;
      const sameCategory = candidate.category === post.category ? 2 : 0;
      return { candidate, score: sharedTags + sameCategory };
    })
    .sort((a, b) => b.score - a.score || new Date(b.candidate.date).getTime() - new Date(a.candidate.date).getTime())
    .slice(0, limit)
    .map(({ candidate }) => candidate);
};

export const getAdjacentPosts = (slug: string): { prev: Post | null; next: Post | null } => {
  const all = getAllPosts();
  const idx = all.findIndex((p) => p.slug === slug);
  if (idx === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: idx < all.length - 1 ? all[idx + 1] : null,
    next: idx > 0 ? all[idx - 1] : null,
  };
};

// Helper function to strip HTML for AI summary and read-time estimation
export const stripHtml = (html: string): string => {
  if (typeof window !== 'undefined') {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
  }
  return html.replace(/<[^>]+>/g, ' ').replace(/\s\s+/g, ' ').trim();
};

export const generateSlug = (title: string, existingSlugs: string[] = []): string => {
  const base =
    title
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '')
      .replace(/--+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '') || 'untitled-post';

  const taken = new Set([...mockPosts.map((p) => p.slug), ...existingSlugs]);
  let slug = base;
  let counter = 1;
  while (taken.has(slug)) {
    slug = `${base}-${counter}`;
    counter++;
  }
  return slug;
};

export type NewPostData = Omit<Post, 'slug' | 'date'>;

export const addPost = (postData: NewPostData): Post => {
  const newSlug = generateSlug(postData.title);
  const newPost: Post = {
    ...postData,
    slug: newSlug,
    date: new Date().toISOString(),
  };
  return newPost;
};
