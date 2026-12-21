'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Menu, ArrowUpRight } from 'lucide-react';
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Brand } from './brand';
const links = [
  ['Features', '/#features'],
  ['AI Advisor', '/#ai'],
  ['Student Mode', '/#student'],
  ['Market News', '/#news'],
  ['Motion Lab', '/effects'],
];
export function Navbar() {
  const [open, setOpen] = useState(false);
  const items = links.map(([label, url]) => (
    <Link key={url} href={url} onClick={() => setOpen(false)}>
      {label}
    </Link>
  ));
  return (
    <header className="mm-nav">
      <div className="shell">
        <Brand />
        <nav aria-label="Main">{items}</nav>
        <div className="mm-account">
          <Link href="/login">Log in</Link>
          <Link className="mm-btn" href="/register">
            Get started <ArrowUpRight size={16} />
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="menu-toggle" aria-label="Open navigation">
              <Menu />
            </SheetTrigger>
            <SheetContent className="p-6">
              <SheetTitle>MoneyMatrix</SheetTitle>
              <nav className="flex flex-col gap-6 py-6">
                {items}
                <Link href="/login">Log in</Link>
                <Link href="/register">Get started</Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
