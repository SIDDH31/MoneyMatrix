'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Target, ArrowLeftRight, Settings, Menu, Newspaper } from 'lucide-react';
import { useState } from 'react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { AIAdvisorSheet } from './ai-advisor-sheet';
import { Brand } from '@/components/layout/brand';
import { toast } from 'sonner';

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };

interface SidebarProps {
  userName: string | null;
  userEmail: string | null;
  studentMode: boolean;
}

import { GraduationCap, Briefcase, LogOut } from 'lucide-react';
import { logoutUser } from '@/actions/auth';
import { toggleStudentMode } from '@/actions/profile';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';

export function Sidebar({ userName, userEmail, studentMode }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setIsPending(true);
    try {
      const result = await toggleStudentMode(checked);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setMobileOpen(false);
      router.push(checked ? '/student' : '/dashboard');
    } catch {
      toast.error('Could not update student mode.');
    } finally {
      setIsPending(false);
    }
  };

  const currentNavItems: NavItem[] = studentMode
    ? [
        { href: '/student', label: 'Overview', icon: LayoutDashboard },
        { href: '/dashboard/goals', label: 'Goals', icon: Target },
        { href: '/dashboard/transactions', label: 'Transactions', icon: ArrowLeftRight },
        { href: '/dashboard/news', label: 'Market News', icon: Newspaper },
        { href: '/dashboard/settings', label: 'Settings', icon: Settings },
      ]
    : [
        { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
        { href: '/investments', label: 'Investments', icon: Briefcase },
        { href: '/dashboard/goals', label: 'Goals', icon: Target },
        { href: '/dashboard/transactions', label: 'Transactions', icon: ArrowLeftRight },
        { href: '/dashboard/news', label: 'Market News', icon: Newspaper },
        { href: '/dashboard/settings', label: 'Settings', icon: Settings },
      ];

  const panel = (id: string) => (
    <div className="flex flex-col h-full overflow-auto">
      <div className="px-5 py-6">
        <Brand />
      </div>
      <p className="text-[11px] px-6 mt-6 uppercase tracking-widest text-muted-foreground font-medium">
        Workspace
      </p>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {currentNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {id === 'desktop-student' && <AIAdvisorSheet inline />}
      {/* Student Mode Toggle */}
      <div className="px-4 py-4 border-t">
        <div className="flex items-center justify-between bg-muted/50 p-3 rounded-lg border">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-primary" />
            <Label htmlFor={id} className="text-sm cursor-pointer">
              Student Mode
            </Label>
          </div>
          <Switch
            id={id}
            aria-label="Student Mode"
            checked={studentMode}
            onCheckedChange={handleToggle}
            disabled={isPending}
          />
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-t">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
            {userName?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{userName || 'User'}</p>
            <p className="text-xs text-muted-foreground truncate">{userEmail || ''}</p>
          </div>
          <form action={logoutUser}>
            <button type="submit" className="p-2 rounded-lg hover:bg-muted" aria-label="Sign out" title="Sign out">
              <LogOut size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
  return (
    <>
      <aside className="hidden lg:block sticky top-0 w-60 h-dvh shrink-0 border-r bg-card">
        {panel('desktop-student')}
      </aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger
          className="fixed left-4 top-3 bg-card border p-2.5 rounded-xl z-30 shadow-sm lg:hidden"
          aria-label="Toggle navigation"
        >
          <Menu size={19} />
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-[min(320px,90vw)]">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          {panel('mobile-student')}
        </SheetContent>
      </Sheet>
    </>
  );
}
