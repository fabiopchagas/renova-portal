import Link from 'next/link';
import type { ReactNode } from 'react';
import { Brand } from './Brand';
import styles from './SiteHeader.module.css';

export function SiteHeader({ account }: { account: ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Brand />
        <nav className={styles.nav} aria-label="Principal">
          <Link href="/#plans" className={`${styles.navLink} ${styles.hideOnSmall}`}>
            Planos
          </Link>
          <div className={styles.account}>{account}</div>
        </nav>
      </div>
    </header>
  );
}
