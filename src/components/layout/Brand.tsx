import Link from 'next/link';
import styles from './SiteHeader.module.css';

export function Brand() {
  return (
    <Link href="/" className={styles.brand} aria-label="Renova, página inicial">
      <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" />
        <path d="M10 22V10h6.5a4 4 0 0 1 0 8H10m6.5 0L22 22" />
      </svg>
      <span>Renova</span>
    </Link>
  );
}
