'use client';

import { Suspense, useEffect, useRef, useState, type FC } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Bold,
  Heading2,
  ImageIcon,
  Info,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  ArrowLeft,
  Eye,
  PenLine,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SafeImage from '@/components/common/SafeImage';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { postFormSchema, type PostFormSchemaType } from './form-schema';
import { estimateReadTime } from '@/lib/read-time';
import { EDITORIAL_COVER_PRESETS, generateSlug, getCategories } from '@/lib/posts';
import { getCustomPostBySlug, getCustomPosts, saveCustomPost } from '@/lib/post-storage';
import { sanitizePostHtml } from '@/lib/sanitize';
import type { Post } from '@/types';

const CreatePostForm: FC = () => {
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editSlug = searchParams.get('edit');
  const { user } = useAuth();
  const contentRef = useRef<HTMLTextAreaElement | null>(null);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([
    'Lifestyle',
    'Well-being',
    'Productivity',
  ]);

  const form = useForm<PostFormSchemaType>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: '',
      content: '<p>Start writing your essay here...</p>',
      excerpt: '',
      featuredImage: EDITORIAL_COVER_PRESETS[0].path,
      author: '',
      category: 'Lifestyle',
      tags: '',
      readTime: '1 min read',
    },
  });

  useEffect(() => {
    setCategorySuggestions(getCategories());
  }, []);

  useEffect(() => {
    if (editSlug) {
      const existing = getCustomPostBySlug(editSlug);
      if (existing) {
        setEditingPost(existing);
        form.reset({
          title: existing.title,
          content: existing.content,
          excerpt: existing.excerpt,
          featuredImage: existing.featuredImage,
          author: existing.author,
          category: existing.category,
          tags: existing.tags.join(', '),
          readTime: existing.readTime,
        });
      }
    }
  }, [editSlug, form]);

  useEffect(() => {
    if (!editSlug && user?.displayName && !form.getValues('author')) {
      form.setValue('author', user.displayName);
    }
  }, [user, editSlug, form]);

  const contentValue = form.watch('content');
  const featuredImageValue = form.watch('featuredImage');
  const titleValue = form.watch('title');
  const excerptValue = form.watch('excerpt');
  const categoryValue = form.watch('category');

  useEffect(() => {
    if (contentValue) {
      form.setValue('readTime', estimateReadTime(contentValue), { shouldValidate: false });
    }
  }, [contentValue, form]);

  const insertSnippet = (before: string, after = '', fallback = 'text') => {
    const textarea = contentRef.current;
    const current = form.getValues('content') || '';
    if (!textarea) {
      form.setValue('content', `${current}\n${before}${fallback}${after}`, { shouldValidate: true });
      return;
    }

    const start = textarea.selectionStart ?? current.length;
    const end = textarea.selectionEnd ?? current.length;
    const selected = current.slice(start, end) || fallback;
    const next = `${current.slice(0, start)}${before}${selected}${after}${current.slice(end)}`;
    form.setValue('content', next, { shouldValidate: true });

    requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + before.length + selected.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const onSubmit: SubmitHandler<PostFormSchemaType> = async (data) => {
    const existingSlugs = getCustomPosts()
      .map((p) => p.slug)
      .filter((s) => s !== editingPost?.slug);

    const slug = editingPost ? editingPost.slug : generateSlug(data.title, existingSlugs);
    const post: Post = {
      slug,
      title: data.title.trim(),
      content: sanitizePostHtml(data.content),
      excerpt: data.excerpt.trim(),
      featuredImage: data.featuredImage.trim(),
      author: data.author.trim(),
      category: data.category.trim(),
      tags: data.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      readTime: estimateReadTime(data.content),
      date: editingPost ? editingPost.date : new Date().toISOString(),
    };

    saveCustomPost(post);
    toast({
      title: editingPost ? 'Changes saved' : 'Post published locally',
      description: 'Your article is now live in this browser.',
    });
    router.push(`/posts/${post.slug}`);
  };

  const toolbarButtons = [
    { label: 'Heading', icon: Heading2, action: () => insertSnippet('\n<h2>', '</h2>\n', 'Section heading') },
    { label: 'Bold', icon: Bold, action: () => insertSnippet('<strong>', '</strong>', 'bold text') },
    { label: 'Italic', icon: Italic, action: () => insertSnippet('<em>', '</em>', 'italic text') },
    { label: 'Bullet list', icon: List, action: () => insertSnippet('\n<ul>\n  <li>', '</li>\n  <li>Second point</li>\n</ul>\n', 'First point') },
    { label: 'Numbered list', icon: ListOrdered, action: () => insertSnippet('\n<ol>\n  <li>', '</li>\n  <li>Second step</li>\n</ol>\n', 'First step') },
    { label: 'Quote', icon: Quote, action: () => insertSnippet('\n<blockquote><p>', '</p></blockquote>\n', 'A meaningful quote') },
    { label: 'Link', icon: Link2, action: () => insertSnippet('<a href="https://example.com" target="_blank" rel="noopener noreferrer">', '</a>', 'link text') },
    { label: 'Image', icon: ImageIcon, action: () => insertSnippet('\n<p><img src="', '" alt="Article illustration" /></p>\n', EDITORIAL_COVER_PRESETS[1].path) },
  ];

  return (
    <div className="max-w-3xl mx-auto py-4 sm:py-8">
      <div className="mb-4">
        <Button variant="ghost" size="sm" asChild className="px-2 -ml-2 text-muted-foreground hover:text-foreground">
          <Link href={editingPost ? `/posts/${editingPost.slug}` : '/'}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {editingPost ? 'Back to article' : 'Back to articles'}
          </Link>
        </Button>
      </div>

      <Card className="border-border/80 shadow-sm">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">
            {editingPost ? 'Edit Post' : 'Write a New Post'}
          </CardTitle>
          <CardDescription>
            Craft your article with live preview and quick formatting tools.
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-0">
          <Alert className="mb-6 bg-secondary/60 border-border">
            <Info className="h-4 w-4 text-primary" />
            <AlertDescription className="text-xs sm:text-sm text-muted-foreground">
              Articles you create are saved locally in this browser (and can be edited or deleted anytime from the article page).
            </AlertDescription>
          </Alert>
        </CardContent>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="A thoughtful title..." className="text-base" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="excerpt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Short Summary (Excerpt)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="One or two sentences shown on the article card..."
                        {...field}
                        rows={2}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel>Article Content</FormLabel>
                      <Badge variant="secondary" className="text-xs">
                        {form.watch('readTime')}
                      </Badge>
                    </div>
                    <Tabs defaultValue="write" className="w-full">
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-lg border border-b-0 border-input bg-muted/50 p-2">
                        <TabsList className="h-8">
                          <TabsTrigger value="write" className="text-xs px-3 h-6">
                            <PenLine className="mr-1.5 h-3 w-3" />
                            Write
                          </TabsTrigger>
                          <TabsTrigger value="preview" className="text-xs px-3 h-6">
                            <Eye className="mr-1.5 h-3 w-3" />
                            Preview
                          </TabsTrigger>
                        </TabsList>

                        <div className="flex flex-wrap items-center gap-0.5">
                          {toolbarButtons.map((btn) => (
                            <Button
                              key={btn.label}
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={btn.action}
                              title={btn.label}
                              aria-label={btn.label}
                              className="h-7 w-7"
                            >
                              <btn.icon className="h-3.5 w-3.5" />
                            </Button>
                          ))}
                        </div>
                      </div>

                      <TabsContent value="write" className="mt-0">
                        <FormControl>
                          <Textarea
                            {...field}
                            ref={(el) => {
                              field.ref(el);
                              contentRef.current = el;
                            }}
                            placeholder="Write your article here. Use the toolbar buttons above to add headings, lists, or quotes."
                            rows={12}
                            className="rounded-t-none font-mono text-sm leading-relaxed"
                          />
                        </FormControl>
                      </TabsContent>

                      <TabsContent value="preview" className="mt-0">
                        <div className="min-h-[260px] rounded-b-lg border border-input bg-card p-6 sm:p-8">
                          {titleValue && (
                            <h2 className="font-headline text-2xl sm:text-3xl font-bold mb-2">
                              {titleValue}
                            </h2>
                          )}
                          {excerptValue && (
                            <p className="text-muted-foreground mb-6 pb-4 border-b border-border/70">
                              {excerptValue}
                            </p>
                          )}
                          <div
                            className="article-prose"
                            dangerouslySetInnerHTML={{
                              __html: sanitizePostHtml(contentValue || '<p>Nothing to preview yet.</p>'),
                            }}
                          />
                        </div>
                      </TabsContent>
                    </Tabs>
                    <FormDescription>
                      HTML is supported and automatically sanitized before display.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="featuredImage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cover Image</FormLabel>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {EDITORIAL_COVER_PRESETS.map((preset) => (
                        <Button
                          key={preset.path}
                          type="button"
                          size="sm"
                          variant={featuredImageValue === preset.path ? 'default' : 'outline'}
                          onClick={() => form.setValue('featuredImage', preset.path, { shouldValidate: true })}
                          className="text-xs h-7"
                        >
                          {preset.label}
                        </Button>
                      ))}
                    </div>
                    <FormControl>
                      <Input placeholder="/images/minimalism-workspace.jpg or https://..." {...field} />
                    </FormControl>
                    {featuredImageValue && (
                      <div className="relative w-full aspect-[16/9] mt-3 rounded-lg overflow-hidden border border-border bg-muted max-w-md">
                        <SafeImage
                          src={featuredImageValue}
                          alt="Cover preview"
                          fill
                          sizes="448px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="author"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author</FormLabel>
                      <FormControl>
                        <Input placeholder="Your name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Lifestyle" {...field} />
                      </FormControl>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {categorySuggestions.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => form.setValue('category', cat, { shouldValidate: true })}
                            className={`text-xs rounded-full px-2.5 py-0.5 border transition-colors ${
                              categoryValue === cat
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/40'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags (comma-separated)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Minimalism, Mindfulness, Routine" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>

            <CardFooter className="flex flex-col sm:flex-row gap-3">
              <Button type="submit" disabled={form.formState.isSubmitting} className="w-full sm:flex-1">
                {editingPost ? 'Save Changes' : 'Publish Post'}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() => router.push(editingPost ? `/posts/${editingPost.slug}` : '/')}
              >
                Cancel
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
};

export default function CreatePostPage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto py-12 text-center text-muted-foreground">Loading editor...</div>}>
      <CreatePostForm />
    </Suspense>
  );
}
