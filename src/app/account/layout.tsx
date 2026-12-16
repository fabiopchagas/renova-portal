import type { Metadata } from 'next';
import { AccountNav } from '@/components/layout/AccountNav';
import styles from './account.module.css';

export const metadata: Metadata = {
  title: { default: 'Minha conta', template: '%s · Minha conta · Renova' },
  robots: { index: false },
};

export default function AccountLayout({ children }: LayoutProps<'/account'>) {
  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>Minha conta</h1>
      <AccountNav />
      {children}
    </div>
  );
}
