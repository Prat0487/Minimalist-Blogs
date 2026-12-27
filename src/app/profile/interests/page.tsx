"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getAllPosts } from '@/lib/posts';
import { postMatchesInterests } from '@/lib/interests';
import type { Post } from '@/types';

const predefinedInterests = [
  "Minimalism", "Personal Growth", "Simplicity", "Mindfulness",
  "Well-being", "Productivity", "Self-care", "Lifestyle",
  "Time Management", "Technology", "Travel", "Food", "Finance",
  "Boundaries", "Routine", "Self-respect",
];

export default function InterestsPage() {
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    setPosts(getAllPosts());
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth');
    }
    if (user) {
      const savedInterestsRaw = localStorage.getItem(`userInterests_${user.uid}`);
      if (savedInterestsRaw) {
        try {
          const savedInterests = JSON.parse(savedInterestsRaw);
          if (Array.isArray(savedInterests) && savedInterests.every((item) => typeof item === 'string')) {
            setSelectedInterests(savedInterests);
          }
        } catch (error) {
          console.error('Error parsing saved interests from localStorage:', error);
        }
      }
    }
  }, [user, authLoading, router]);

  const topicCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const topic of predefinedInterests) {
      counts.set(topic, posts.filter((p) => postMatchesInterests(p, [topic])).length);
    }
    return counts;
  }, [posts]);

  const sortedInterests = useMemo(
    () => [...predefinedInterests].sort((a, b) => (topicCounts.get(b) || 0) - (topicCounts.get(a) || 0) || a.localeCompare(b)),
    [topicCounts]
  );

  const handleInterestChange = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((item) => item !== interest) : [...prev, interest]
    );
  };

  const handleSelectAvailable = () => {
    setSelectedInterests(predefinedInterests.filter((t) => (topicCounts.get(t) || 0) > 0));
  };
  const handleClearAll = () => setSelectedInterests([]);

  const handleSaveChanges = () => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to save interests.',
        variant: 'destructive',
      });
      return;
    }

    localStorage.setItem(`userInterests_${user.uid}`, JSON.stringify(selectedInterests));

    toast({
      title: 'Interests saved',
      description:
        selectedInterests.length > 0
          ? 'Your homepage now highlights articles matching your interests.'
          : 'Your feed will show all articles until you select interests.',
    });
    router.push('/');
  };

  if (authLoading || !user) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-10">
      <Card className="shadow-sm border-border/80">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">Select Your Interests</CardTitle>
          <CardDescription>
            Topics with articles are shown first so you never land on an empty feed.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge variant="secondary">{selectedInterests.length} selected</Badge>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={handleSelectAvailable}>
                Select with articles
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={handleClearAll}>
                Clear
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {sortedInterests.map((interest) => {
              const count = topicCounts.get(interest) || 0;
              const id = `interest-${interest.toLowerCase().replace(/\s+/g, '-')}`;
              const checked = selectedInterests.includes(interest);
              return (
                <Label
                  key={interest}
                  htmlFor={id}
                  className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    checked
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:bg-muted/50'
                  } ${count === 0 ? 'opacity-65' : ''}`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Checkbox
                      id={id}
                      checked={checked}
                      onCheckedChange={() => handleInterestChange(interest)}
                    />
                    <span className="text-sm font-normal truncate">{interest}</span>
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">{count}</span>
                </Label>
              );
            })}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3">
          <Button onClick={handleSaveChanges} className="w-full sm:flex-1">
            Save Interests
          </Button>
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => router.push('/')}>
            Cancel
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
