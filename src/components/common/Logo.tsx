import Link from 'next/link';
import type { FC } from 'react';

const Logo: FC = () => {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 text-xl sm:text-2xl font-headline font-bold tracking-tight text-foreground hover:text-primary transition-colors whitespace-nowrap"
    >
      <span className="inline-block h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
      <span>Minimalist Blogs</span>
    </Link>
  );
};

export default Logo;
