"use client";

import { ShoppingBasket, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth, useUser } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

export default function Header() {
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();

  const logout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-card px-4 shadow-sm sm:px-6">
      <div className="flex items-center gap-2">
        <ShoppingBasket className="h-7 w-7 text-primary" />
        <h1 className="font-headline text-2xl font-semibold text-foreground">
          Billing Assistant
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <p className="hidden text-sm text-muted-foreground sm:block">
          Welcome, <span className="font-medium text-foreground">{user?.email}</span>
        </p>
        <Button variant="outline" size="sm" onClick={logout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </header>
  );
}
