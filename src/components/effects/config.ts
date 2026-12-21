// Individual switches apply to the playground and public pages.
export const effects = {
  particles: true,
  blueprint: true,
  gravity: true,
  exploded: true,
  jelly: true,
  road: true,
  variants: true,
  tunnel: true,
  spiral: true,
  portal: true,
} as const satisfies Record<string, boolean>;

export const stories = [
  { title: 'Net worth', href: '/#preview' },
  { title: 'Saving', href: '/dashboard/goals' },
  { title: 'Student life', href: '/#student' },
  { title: 'Financial goals', href: '/dashboard/goals' },
  { title: 'Assets', href: '/#features' },
  { title: 'Investing', href: '/investments' },
].map((story, index) => ({ ...story, src: '/stories/' + index + '.webp' }));
