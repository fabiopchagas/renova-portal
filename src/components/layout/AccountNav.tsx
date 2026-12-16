'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './AccountNav.module.css';

const LINKS: { href: Route; label: string }[] = [
  { href: '/account', label: 'Assinatura' },
  { href: '/account/invoices', label: 'Faturas' },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Minha conta" className={styles.nav}>
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={styles.navLink}
          aria-current={pathname === link.href ? 'page' : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
