"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { deleteCustomPost, isCustomPost, POSTS_UPDATED_EVENT } from '@/lib/post-storage';
import { removeBookmark } from '@/lib/bookmarks';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

interface LocalPostActionsProps {
  slug: string;
  title: string;
}

export default function LocalPostActions({ slug, title }: LocalPostActionsProps) {
  const [isLocal, setIsLocal] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    const sync = () => setIsLocal(isCustomPost(slug));
    sync();
    window.addEventListener(POSTS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(POSTS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [slug]);

  if (!isLocal) {
    return null;
  }

  const handleDelete = () => {
    deleteCustomPost(slug);
    removeBookmark(slug, user?.uid);
    removeBookmark(slug, null);
    toast({
      title: 'Post deleted',
      description: `"${title}" was removed from this browser.`,
    });
    router.push('/');
  };

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-secondary/50 px-4 py-3">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Badge variant="secondary" className="bg-primary/15 text-primary border-primary/20">
          Saved locally
        </Badge>
        <span>Stored only in this browser.</span>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/posts/new?edit=${encodeURIComponent(slug)}`}>
            <Pencil className="mr-1.5 h-3.5 w-3.5" />
            Edit
          </Link>
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this post?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove &quot;{title}&quot; from your browser storage. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
