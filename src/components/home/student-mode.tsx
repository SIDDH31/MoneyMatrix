import { ArrowRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
export function StudentMode() {
  return (
    <section id="student" className="shell student-grid">
      <Image
        src="/stories/2.webp"
        width={800}
        height={600}
        alt="Student studying in a library"
        unoptimized
      />
      <div>
        <p className="kicker">Student Mode</p>
        <h2 className="display-head">Make your allowance last.</h2>
        <p className="text-muted-foreground leading-relaxed mb-7">
          A simpler view of stipends, expenses and savings for students aged 18 and over. Set a target for a new
          laptop or your next semester.
        </p>
        <Link href="/register?mode=student" className={buttonVariants({ size: 'lg' })}>
          Start Student Mode <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
