'use client';
import { Suspense } from 'react';
import PageContent from '@/components/PageContent';
import { Skeleton } from '@/components/ui/skeleton';

// A simple loading skeleton for the page content
const PageSkeleton = () => (
  <div className="container mx-auto px-4 py-8">
    <Skeleton className="h-10 w-1/3 mb-8" />
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-56 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  </div>
);


export default function Home() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}
