import Link from 'next/link';

export const navLinks: { href: string; label: string; external?: boolean }[] = [
  {
    href: 'https://github.com/codeplaygroundspace/trackydoro',
    label: 'Contribute',
    external: true,
  },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/about', label: 'About' },
];

const linkClass = 'hover:text-foreground transition-colors';

export default function NavMenu() {
  return (
    <nav
      aria-label="Main"
      className="flex items-center gap-4 sm:gap-6 text-sm text-muted-foreground"
    >
      {navLinks.map(({ href, label, external }) =>
        external ? (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {label}
          </a>
        ) : (
          <Link key={href} href={href} className={linkClass}>
            {label}
          </Link>
        ),
      )}
    </nav>
  );
}
