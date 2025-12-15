"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import MainApp from '@/components/main-app';
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

export default function HomePage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-background">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-card px-4 md:px-6">
          <Skeleton className="h-8 w-48" />
          <div className="ml-auto">
            <Skeleton className="h-8 w-20" />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto grid w-full max-w-6xl gap-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-[1fr_400px]">
              <div className="flex flex-col gap-6">
                <Card>
                  <Skeleton className="h-[400px] w-full" />
                </Card>
              </div>
              <div className="flex flex-col gap-6">
                <Card>
                  <Skeleton className="h-[500px] w-full" />
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return <MainApp />;
}
