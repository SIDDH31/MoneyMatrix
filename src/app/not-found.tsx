import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="m-auto flex max-w-md flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">This MoneyMatrix link may be out of date.</p>
      <Link href="/" className="underline">Back to home</Link>
    </main>
  );
}
