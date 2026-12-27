import { Suspense } from 'react';
import HomePageContent from '@/components/home/HomePageContent';
import PostGridSkeleton from '@/components/blog/PostGridSkeleton';

export default function HomePage() {
  return (
    <Suspense fallback={<PostGridSkeleton showFeatured count={2} />}>
      <HomePageContent />
    </Suspense>
  );
}
