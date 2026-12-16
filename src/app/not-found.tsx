import type { Metadata } from 'next';
import styles from '@/components/layout/StatusPage.module.css';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = { title: 'Página não encontrada' };

export default function NotFound() {
  return (
    <div className={`container ${styles.page}`}>
      <p className={styles.code}>Erro 404</p>
      <h1 className={styles.title}>Página não encontrada</h1>
      <p className={styles.text}>O endereço não existe ou o plano não está mais disponível.</p>
      <ButtonLink href="/">Voltar ao início</ButtonLink>
    </div>
  );
}
