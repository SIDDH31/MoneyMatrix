'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-lg flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">We couldn’t load this page</h1>
      <p className="text-muted-foreground">Try again in a moment. If the problem continues, check that the MoneyMatrix server and database are running.</p>
      <div className="flex items-center gap-5">
        <Button onClick={retry}>Try again</Button>
        <Link className="underline" href="/">Back to home</Link>
      </div>
    </main>
  );
}
